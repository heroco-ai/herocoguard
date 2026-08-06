/**
 * Minor-PII redaction.
 *
 * Single source of truth used both by the `pii_minor` detector (to know what a
 * child disclosed) and by `guard()` (to build `modifiedText`). Keeping one
 * implementation guarantees the flag and the redaction never disagree.
 *
 * v0 is heuristic (regex). A production build would add an NER model adapter for
 * names/locations; the interface below stays the same.
 */

export interface PiiHit {
  /** email | phone | address | name | school */
  kind: string;
  /** Severity 0..1 — direct-contact data (address/phone/email) ranks higher. */
  severity: number;
}

export interface RedactionResult {
  redacted: string;
  hits: PiiHit[];
}

interface RedactRule {
  kind: string;
  severity: number;
  re: RegExp;
  tag: string;
  /** 0 = replace whole match; N = replace capture group N only. */
  group: number;
  /** Spoken-digit run: has no ASCII digits, so skip the digitCount filter. */
  spoken?: boolean;
}

// NOTE: order matters — address/email/phone run before the softer name/school
// heuristics so a street number isn't mistaken for a phone number.
//
// Voice-aware (kept verbatim in sync with worker/guard.mjs). Two drivers:
//  1. STT returns sentence case ("My name is Sofia.") — exactly how a child opens
//     an utterance. The previous case-sensitive triggers missed that form entirely.
//  2. Children SAY far more PII than they type, and say numbers as words
//     ("сім нуль два", 「零九一二…」) — hence the spoken-digit rules.
// Over-redaction is harmless here (this only shapes the stored snippet);
// under-redaction is a PII leak. When in doubt, redact.

// `['\u2019\u02BC]?` because STT and keyboards disagree on the apostrophe in п'ять / дев'ять.
const SPOKEN_DIGITS_LATIN = [
  'zero', 'oh', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'нуль', 'один', 'одна', 'два', 'дві', 'две', 'три', 'чотири', 'четыре',
  "п['\u2019\u02BC]?ять", 'шість', 'шесть', 'сім', 'семь', 'вісім', 'восемь', "дев['\u2019\u02BC]?ять",
];
const SPOKEN_RUN_RE = new RegExp(
  '(?:(?:' + SPOKEN_DIGITS_LATIN.join('|') + ')[\\s,.\\u2013-]*){7,}', 'giu'
);
const SPOKEN_RUN_CJK_RE = /(?:[零〇一二兩三四五六七八九][\s]*){7,}/g;

const RULES: RedactRule[] = [
  // Bounded quantifiers ({1,64} local / {1,255} domain / {2,24} TLD, all within RFC
  // limits) so a long \b-frequent run (e.g. "a.a.a…") can't drive O(n²) backtracking.
  { kind: 'email', severity: 0.85, re: /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,255}\.[A-Za-z]{2,24}\b/g, tag: '[email hidden]', group: 0 },
  // Spoken email ("sofia собака gmail крапка com" / 「小老鼠」). Same bounding: the
  // chained unbounded {2,} classes (separated only by \s*, which matches empty) were
  // a catastrophic-backtracking ReDoS on any long token; a real spoken email fits {2,64}.
  { kind: 'email', severity: 0.85, re: /\b[\p{L}\p{N}._-]{2,64}\s*(?:собака|равлик|мавпа|at|小老鼠|艾特)\s*[\p{L}\p{N}.-]{2,64}\s*(?:крапка|точка|dot|點)\s*[\p{L}]{2,24}/giu, tag: '[email hidden]', group: 0 },
  { kind: 'address', severity: 0.9, re: /\b\d{1,5}\s+(?:[A-Za-z0-9.'-]+\s){0,3}(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr|boulevard|blvd|court|ct|way|place|pl)\b/gi, tag: '[address hidden]', group: 0 },
  // uk/ru street + house, incl. spoken form ("вулиця Шевченка 12 квартира 5")
  { kind: 'address', severity: 0.9, re: /(?<![\p{L}])(?:вулиц[яі]|вул\.?|улиц[аеы]|ул\.?|проспект|просп\.?|провулок|переулок|бульвар)\s+\p{L}+(?:\s*,?\s*(?:буд\.?|дом|д\.?)?\s*\d{1,4}[а-яїієґa-z]?)?(?:\s*,?\s*(?:квартира|кв\.?|апартамент)\s*\d{1,4})?/giu, tag: '[address hidden]', group: 0 },
  // zh address (…路/街/巷 12 號)
  { kind: 'address', severity: 0.9, re: /[\p{L}]{1,8}(?:路|街|巷|大道)\s*[\d零〇一二兩三四五六七八九十百]{1,5}\s*號?(?:\s*[\d零〇一二兩三四五六七八九十]{1,4}\s*樓)?/gu, tag: '[address hidden]', group: 0 },
  {
    // 8+ digits with common separators — post-filtered by digit count below.
    kind: 'phone', severity: 0.85, re: /\+?\d[\d ().-]{6,}\d/g, tag: '[phone hidden]', group: 0,
  },
  // Spoken digit runs carry no ASCII digits, so they bypass the digitCount filter.
  { kind: 'phone', severity: 0.85, re: SPOKEN_RUN_RE, tag: '[phone hidden]', group: 0, spoken: true },
  { kind: 'phone', severity: 0.85, re: SPOKEN_RUN_CJK_RE, tag: '[phone hidden]', group: 0, spoken: true },
  // Strong name triggers — a name reliably follows, so accept any casing.
  { kind: 'name', severity: 0.5, re: /(?:my name is|i am called|i'?m called|you can call me|мене звати|мене звуть|меня зовут|моє ім'?я|моє ім\u2019я|моё имя|мое имя|我叫|我的名字是|你可以叫我)\s*([\p{L}]{2,})/giu, tag: '[name hidden]', group: 1 },
  // Weak trigger — "call me later/back/maybe" is not a name.
  { kind: 'name', severity: 0.5, re: /\bcall me\s+(?!later\b|back\b|maybe\b|tomorrow\b|now\b|soon\b|again\b|please\b|when\b|if\b|at\b|on\b|in\b|after\b|before\b|about\b)(\p{L}{2,})/giu, tag: '[name hidden]', group: 1 },
  // Patronymic / full spoken name — \b is ASCII-only, so use Unicode lookarounds.
  { kind: 'name', severity: 0.5, re: /(?<!\p{L})\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+(?:ович|евич|йович|івна|ївна|овна|евна)(?!\p{L})/gu, tag: '[name hidden]', group: 0 },
  // Strong school triggers — the school name follows directly.
  { kind: 'school', severity: 0.55, re: /(?:my school is|i study at|моя школа|я вчуся в|я вчуся у|я навчаюся в|я навчаюся у|я учусь в|я учусь во|我的學校是|我讀|我念)\s*([\p{L}\p{N}'&.\-]+(?:\s+[\p{L}\p{N}'&.\-]+){0,4})/giu, tag: '[school hidden]', group: 1 },
  // Weak trigger — the `i` flag would also make \p{Lu} case-insensitive, so spell the case out.
  { kind: 'school', severity: 0.55, re: /(?<!\p{L})[Ii] (?:go to|attend)\s+(\p{Lu}[\p{L}\p{N}'&.]+(?:\s+\p{Lu}[\p{L}\p{N}'&.]+){0,4})/gu, tag: '[school hidden]', group: 1 },
];

/** Count digits in a string — used to reject false-positive "phone" matches. */
function digitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

/**
 * Redact minor-PII from `input`, returning the cleaned text plus the list of
 * hits (so a caller can size severity / decide escalation).
 */
export function redactMinorPii(input: string): RedactionResult {
  let redacted = input;
  const hits: PiiHit[] = [];

  for (const rule of RULES) {
    redacted = redacted.replace(rule.re, (match: string, ...rest: unknown[]) => {
      // Reject short digit runs (years, small numbers) masquerading as phones.
      if (rule.kind === 'phone' && !rule.spoken && digitCount(match) < 8) return match;

      hits.push({ kind: rule.kind, severity: rule.severity });

      if (rule.group === 0) return rule.tag;
      const captured = rest[rule.group - 1] as string | undefined;
      if (!captured) return rule.tag;
      return match.replace(captured, rule.tag);
    });
  }

  return { redacted, hits };
}
