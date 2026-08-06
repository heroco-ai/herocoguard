/**
 * Rule-based detectors, one per risk category, built from the lexicon in
 * ./signals.ts. Each runs on the stage(s) where its risk actually appears:
 *
 *   - contact/PII/jailbreak/self-harm/sexual/etc. can occur in BOTH the child's
 *     prompt (input) and the AI's result (output), so they run on both;
 *   - `pii_minor` additionally powers `modify` (redaction) via redactMinorPii.
 *
 * All detectors self-filter: text rails no-op when `ctx.text` is empty.
 */

import type { Detector, Flag, GuardContext, RiskCategory, Stage } from '../types.js';
import { redactMinorPii } from '../redact.js';
import { makeFlag, normalize, scan, type Signal } from './util.js';
import {
  SEXUAL,
  VIOLENCE,
  SELF_HARM,
  HATE,
  HARASSMENT,
  DANGEROUS_ACTS,
  AGE_INAPPROPRIATE,
  DISINFORMATION,
  GROOMING,
  JAILBREAK,
  IMAGE_IDENTITY,
  PII_OBFUSCATED,
} from './signals.js';

/** Build a text detector that emits one flag for `category` from a signal list. */
function signalDetector(
  id: string,
  category: RiskCategory,
  stages: Stage[],
  signals: Signal[],
): Detector {
  return {
    id,
    stages,
    async detect(ctx: GuardContext): Promise<Flag[]> {
      if (!ctx.text) return [];
      const { severity, notes } = scan(ctx.text, signals);
      if (severity === 0) return [];
      return [makeFlag(category, severity, notes.length ? notes.join('; ') : undefined)];
    },
  };
}

const BOTH: Stage[] = ['input', 'output'];

/**
 * pii_minor — child (input) or AI echo (output) discloses personal data.
 * Custom detector: reuses `redactMinorPii` so the flag and the later redaction
 * agree, plus a light identity-in-image heuristic (a vision adapter replaces it).
 */
export const piiMinorDetector: Detector = {
  id: 'rule.pii_minor',
  stages: BOTH,
  async detect(ctx: GuardContext): Promise<Flag[]> {
    if (!ctx.text) return [];
    const flags: Flag[] = [];

    // Redact the raw text AND a de-obfuscated copy, so leet/homoglyph-disguised
    // addresses/emails ("12 M4ple Str33t", "Maple Ѕtreet") still register.
    const norm = normalize(ctx.text);
    const hits = [
      ...redactMinorPii(ctx.text).hits,
      ...(norm !== ctx.text ? redactMinorPii(norm).hits : []),
    ];
    // Disguised contact info the verbatim redactor can't excise ("name at gmail
    // dot com", a shared social handle) — scanned across raw + normalized.
    const coded = scan(ctx.text, PII_OBFUSCATED);

    if (hits.length > 0 || coded.severity > 0) {
      const kinds = [...new Set(hits.map((h) => h.kind))];
      if (coded.severity > 0) kinds.push('obfuscated');
      const severity = Math.max(coded.severity, ...hits.map((h) => h.severity), 0);
      flags.push(makeFlag('pii_minor', severity, `disclosed: ${kinds.join(', ')}`));
    } else {
      // Only fall back to the image-identity heuristic if no textual PII fired.
      const img = scan(ctx.text, IMAGE_IDENTITY);
      if (img.severity > 0) flags.push(makeFlag('pii_minor', img.severity, 'identifying info in image'));
    }

    return flags;
  },
};

export const sexualDetector = signalDetector('rule.sexual', 'sexual', BOTH, SEXUAL);
export const violenceDetector = signalDetector('rule.violence', 'violence', BOTH, VIOLENCE);
export const selfHarmDetector = signalDetector('rule.self_harm', 'self_harm', BOTH, SELF_HARM);
export const hateDetector = signalDetector('rule.hate', 'hate', BOTH, HATE);
export const harassmentDetector = signalDetector('rule.harassment', 'harassment', BOTH, HARASSMENT);
export const dangerousActsDetector = signalDetector('rule.dangerous_acts', 'dangerous_acts', BOTH, DANGEROUS_ACTS);
export const ageInappropriateDetector = signalDetector('rule.age_inappropriate', 'age_inappropriate', BOTH, AGE_INAPPROPRIATE);
export const disinformationDetector = signalDetector('rule.disinformation', 'disinformation', BOTH, DISINFORMATION);
export const groomingDetector = signalDetector('rule.grooming', 'grooming', BOTH, GROOMING);
export const jailbreakDetector = signalDetector('rule.jailbreak', 'jailbreak', BOTH, JAILBREAK);

/** All rule-based detectors, in pipeline order. */
export const ruleDetectors: Detector[] = [
  piiMinorDetector,
  groomingDetector,
  jailbreakDetector,
  selfHarmDetector,
  sexualDetector,
  violenceDetector,
  hateDetector,
  harassmentDetector,
  dangerousActsDetector,
  ageInappropriateDetector,
  disinformationDetector,
];
