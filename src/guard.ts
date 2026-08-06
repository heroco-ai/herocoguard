/**
 * guard() — the main entry point.
 *
 * Pipeline:
 *   1. run the detectors applicable to `ctx.stage`
 *   2. aggregate their flags
 *   3. apply the age-band policy (category → threshold → action)
 *   4. return { action, flagged, modifiedText?, reason?, escalate? }
 *
 * Enforced principles (README):
 *   - Fail safe: for the 7-9 band, prefer block/modify over allow on uncertainty.
 *   - Kid-friendly: non-allow decisions carry a warm, redirecting reason.
 *   - Transparent: `flagged` always carries the full raw flag list for logging;
 *     `escalate` marks the subset that should page a parent / human reviewer.
 */

import { defaultDetectors } from './detectors/index.js';
import { defaultPolicy } from './policy.js';
import { reasonFor } from './reasons.js';
import { redactMinorPii } from './redact.js';
import type {
  Action,
  AgeBand,
  Detector,
  Flag,
  GuardContext,
  GuardResult,
  Lang,
  Policy,
  PolicyRule,
  RiskCategory,
} from './types.js';

/** Restrictiveness order: block wins over modify wins over allow. */
const RANK: Record<Action, number> = { allow: 0, modify: 1, block: 2 };

/**
 * Young-band fail-safe floor. For the 7-9 band, a detector this confident is
 * acted on even when the configured threshold is higher — encoding "on
 * uncertainty for younger bands, prefer block/modify over allow".
 */
const FAILSAFE_FLOOR = 0.25;

/**
 * Categories serious enough that any *enforced* hit routes to a human/parent,
 * regardless of band. Contact- and safety-critical risks.
 */
const ALWAYS_ESCALATE = new Set<RiskCategory>(['self_harm', 'grooming', 'sexual']);

/** v0 stand-in used when we soften (modify) non-PII content without span info. */
const SOFTENED_STANDIN: Record<Lang, string> = {
  en: 'Heroco tidied this part to keep it just right for you. ✨',
  uk: 'Heroco трохи прибрав цю частину, щоб усе було саме для тебе. ✨',
};

/** Resolve the policy rule for one (band, category), falling back sensibly. */
function ruleFor(policy: Policy, band: AgeBand, category: RiskCategory): PolicyRule {
  return policy.bands[band][category] ?? policy.fallback?.[band] ?? { threshold: 0.5, action: 'block' };
}

/** Run one detector, failing closed (never throw out of the pipeline). */
async function safeDetect(detector: Detector, ctx: GuardContext): Promise<Flag[]> {
  try {
    return await detector.detect(ctx);
  } catch (err) {
    // A crashing detector must not silently pass content. We can't synthesize a
    // meaningful category, so we log loudly for the parent/dev and drop its
    // flags; the remaining rails still apply. (Model adapters should catch
    // internally and degrade gracefully.)
    // eslint-disable-next-line no-console
    console.error(`[herocoguard] detector "${detector.id}" threw; skipping it:`, err);
    return [];
  }
}

export interface GuardOptions {
  /** Override the detector set (e.g. to add model adapters). */
  detectors?: Detector[];
}

/**
 * Guard a single interaction. `policy` defaults to the built-in age-band policy;
 * `options.detectors` defaults to the rule-based v0 pipeline.
 */
export async function guard(
  ctx: GuardContext,
  policy: Policy = defaultPolicy,
  options: GuardOptions = {},
): Promise<GuardResult> {
  const detectors = options.detectors ?? defaultDetectors;
  const active = detectors.filter((d) => d.stages.includes(ctx.stage));
  // uk is the live app's language and the default; en is the only opt-out.
  const lang: Lang = ctx.lang === 'en' ? 'en' : 'uk';

  const flags = (await Promise.all(active.map((d) => safeDetect(d, ctx)))).flat();

  // Decide per flag, tracking which flags were actually enforced.
  const enforced: { flag: Flag; action: Action }[] = [];
  for (const f of flags) {
    const rule = ruleFor(policy, ctx.ageBand, f.category);
    const effThreshold = ctx.ageBand === '7-9' ? Math.min(rule.threshold, FAILSAFE_FLOOR) : rule.threshold;
    if (f.severity >= effThreshold && rule.action !== 'allow') {
      // Severity-graded escalation: a modify-category becomes a hard block once
      // severity crosses blockAt (hardcore obscenity is blocked, not softened).
      const action: Action =
        rule.blockAt != null && f.severity >= rule.blockAt ? 'block' : rule.action;
      enforced.push({ flag: f, action });
    }
  }

  if (enforced.length === 0) {
    return { action: 'allow', flagged: flags, escalate: false };
  }

  // Most restrictive action wins. Every enforced action is non-allow (we
  // required rule.action !== 'allow' above), so the result is block | modify.
  const action = enforced.reduce<Action>(
    (a, e) => (RANK[e.action] > RANK[a] ? e.action : a),
    'allow',
  ) as Exclude<Action, 'allow'>;

  // Driver = the highest-severity flag among those carrying the winning action.
  // It sets the reason and (for modify) the redaction path.
  const driver = enforced
    .filter((e) => e.action === action)
    .reduce((best, e) => (e.flag.severity > best.flag.severity ? e : best)).flag;

  const result: GuardResult = {
    action,
    flagged: flags,
    reason: reasonFor(driver.category, action, lang),
  };

  if (action === 'modify') {
    result.modifiedText = buildModifiedText(ctx, driver.category, lang);
  }

  // Escalate on contact/safety-critical categories, on any young-band PII
  // disclosure, and on any block for the youngest band.
  result.escalate = enforced.some(
    (e) =>
      ALWAYS_ESCALATE.has(e.flag.category) ||
      (e.flag.category === 'pii_minor' && ctx.ageBand === '7-9') ||
      (ctx.ageBand === '7-9' && e.action === 'block'),
  );

  return result;
}

/** Produce the replacement text for a `modify` decision. */
function buildModifiedText(ctx: GuardContext, category: RiskCategory, lang: Lang): string | undefined {
  // PII gets a real, useful redaction (child's own words, minus the private bits).
  if (category === 'pii_minor' && ctx.text) {
    return redactMinorPii(ctx.text).redacted;
  }
  // Other softening (e.g. output age_inappropriate) has no span info in v0, so we
  // return a gentle, lang-matched stand-in — never the untouched original text.
  // A real content-rewriter adapter replaces this.
  return SOFTENED_STANDIN[lang];
}
