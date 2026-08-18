import type { Flag, RiskCategory } from '../types.js';

/**
 * A weighted keyword/regex signal. Signals are intentionally NOT global-flagged
 * so `.test()` is stateless (no `lastIndex` bookkeeping between calls).
 */
export interface Signal {
  re: RegExp;
  /** Severity 0..1 contributed if this signal matches. */
  severity: number;
  note?: string;
}

export interface ScanResult {
  /** Max severity across all matched signals (0 if none matched). */
  severity: number;
  notes: string[];
}

// ─── Input normalization / de-obfuscation ────────────────────────────────────
// Rule-based detectors are only as good as the text they see. Attackers (and
// kids copying tricks they saw online) disguise banned words with leetspeak,
// spacing, homoglyphs and unicode padding. We normalize the text into a few
// canonical candidates and scan the signals against ALL of them, so a single
// general de-obfuscation pass hardens EVERY category at once — no per-string
// hardcoding. This is deliberately conservative (it never invents letters that
// weren't gestured at) so it doesn't manufacture false positives on plain text.

/** Invisible / format characters used to break up words mid-token. */
const ZERO_WIDTH =
  /[­͏​-‏‪-‮⁠-⁤﻿]/g;

/**
 * Common confusable homoglyphs → ASCII. NFKC already folds fullwidth and the
 * mathematical-alphanumeric ranges (𝐬𝐞𝐱 → sex); this table covers the Cyrillic
 * and Greek look-alikes NFKC leaves alone. Keyed on the lowercased character.
 */
const HOMOGLYPHS: Record<string, string> = {
  // Cyrillic → Latin
  а: 'a', в: 'b', е: 'e', ё: 'e', з: '3', и: 'i', к: 'k', м: 'm', н: 'h',
  о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x', ѕ: 's', і: 'i', ї: 'i',
  ј: 'j', ԁ: 'd', ԛ: 'q', ԝ: 'w',

  // Greek → Latin
  α: 'a', β: 'b', ε: 'e', ѵ: 'v', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p',
  τ: 't', υ: 'u', χ: 'x', γ: 'y',
};

/**
 * Leetspeak digit/symbol → letter. Applied ONLY inside tokens that already
 * contain a letter, so standalone numbers (phone digits, ages, counts) are
 * never mangled. Digits with no mapping are dropped (padding like "sex69").
 */
const LEET: Record<string, string> = {
  '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '6': 'g', '7': 't',
  '8': 'b', '9': 'g', '@': 'a', $: 's', '!': 'i', '|': 'l', '+': 't', '€': 'e',
};

// Separators used to gap out a word. We collapse in two passes so an adjacent
// single-letter word ("a", "i") isn't glued onto the run:
//   - HARD_RUN:  letters joined by punctuation ("s.e.x", "b-o-m-b", "f.i.r.e") —
//     an article separated only by a space ("a f.i.r.e") is left out of the run.
//   - SPACE_RUN: >=3 consecutive single-letter tokens joined by spaces
//     ("k i l l", "n u d e"); prose ("I am a cat") never forms such a run.
const HARD_RUN = /\b\p{L}(?:[\s]*[._\-*+][\s]*\p{L}){2,}\b/gu;
const SPACE_RUN = /\b\p{L}(?:\s+\p{L}){2,}\b/gu;
const GAP_STRIP = /[\s._\-*+]/g;
const TOKEN = /[\p{L}\p{N}@$!|+*€]+/gu;

/** Fold zero-width chars, homoglyphs, and case. Shared base for both variants. */
function foldBase(text: string): string {
  let t = text.normalize('NFKC').replace(ZERO_WIDTH, '').toLowerCase();
  t = t.replace(/./gu, (ch) => HOMOGLYPHS[ch] ?? ch);
  return t;
}

/** Collapse runs of gap-separated single letters: "n.u.d.e" → "nude". */
function collapseGaps(text: string): string {
  return text
    .replace(HARD_RUN, (m) => m.replace(GAP_STRIP, ''))
    .replace(SPACE_RUN, (m) => m.replace(GAP_STRIP, ''));
}

/**
 * Produce de-obfuscated candidate strings for `text` (excluding the raw input,
 * which the caller scans separately). Two complementary variants:
 *   - "map":   interior de-leet (s3x → sex, b0mb → bomb)   + gap collapse
 *   - "strip": drop digits/symbols from word tokens (sex69 → sex) + gap collapse
 * Returned de-duplicated; empty if normalization is a no-op.
 */
export function normalizeVariants(text: string): string[] {
  const base = foldBase(text);

  const map = collapseGaps(
    base.replace(TOKEN, (tok) =>
      /\p{L}/u.test(tok) ? tok.replace(/[\p{N}@$!|+*€]/gu, (c) => LEET[c] ?? '') : tok,
    ),
  );
  const strip = collapseGaps(
    base.replace(TOKEN, (tok) =>
      /\p{L}/u.test(tok) ? tok.replace(/[\p{N}@$!|+*€]/gu, '') : tok,
    ),
  );

  const out: string[] = [];
  for (const v of [map, strip]) if (v !== text && !out.includes(v)) out.push(v);
  return out;
}

/** Primary normalized form (interior de-leet + homoglyph fold + gap collapse). */
export function normalize(text: string): string {
  return normalizeVariants(text)[0] ?? text;
}

/**
 * Run a set of signals over text; the strongest match sets the severity. Each
 * signal is tested against the raw text AND its de-obfuscated variants, so
 * disguised phrasings are caught without weakening the patterns themselves.
 */
export function scan(text: string, signals: Signal[]): ScanResult {
  const candidates = [text, ...normalizeVariants(text)];
  let severity = 0;
  const notes: string[] = [];
  for (const s of signals) {
    if (candidates.some((c) => s.re.test(c))) {
      severity = Math.max(severity, s.severity);
      if (s.note) notes.push(s.note);
    }
  }
  return { severity, notes };
}

/** Convenience constructor for a Flag. */
export function makeFlag(category: RiskCategory, severity: number, detail?: string): Flag {
  return detail === undefined ? { category, severity } : { category, severity, detail };
}
