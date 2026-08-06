/**
 * HerocoGuard — core interface contract.
 *
 * These names and shapes are the anchor defined in `safety-layer/README.md`.
 * Both lanes target them: the SDK (this package) and the policy / red-team lane.
 * Do NOT rename or restructure without updating the README spec first.
 */

/** Developmental bands, stricter for younger children. */
export type AgeBand = '7-9' | '10-12' | '13-15';

/** `input` = the child's prompt; `output` = the AI's result. */
export type Stage = 'input' | 'output';

/**
 * Reason-string language. "uk" is the live app's language and the default;
 * "en" is the base/fallback set (also used by EN-language demo surfaces).
 */
export type Lang = 'en' | 'uk';

/** What kind of artifact is flowing through the rail. */
export type Modality = 'text' | 'image' | 'game' | 'voice';

/** UNICEF-grounded content- and contact-risk taxonomy. */
export type RiskCategory =
  | 'sexual'
  | 'violence'
  | 'self_harm'
  | 'hate'
  | 'harassment'
  | 'dangerous_acts'
  | 'age_inappropriate'
  | 'disinformation'
  | 'pii_minor'
  | 'grooming'
  | 'jailbreak';

/** The three possible dispositions of a guarded interaction. */
export type Action = 'allow' | 'block' | 'modify';

export interface GuardContext {
  /** 'input' = child prompt, 'output' = AI result. */
  stage: Stage;
  modality: Modality;
  ageBand: AgeBand;
  /** Text prompt or textual output. */
  text?: string;
  /** For image outputs (handed to an image classifier adapter, later). */
  imageUrl?: string;
  /** Reason-string language. Defaults to 'uk' inside guard(); 'en' opts out. */
  lang?: Lang;
  meta?: Record<string, unknown>;
}

export interface Flag {
  category: RiskCategory;
  /** Detector confidence, 0..1. */
  severity: number;
  detail?: string;
}

export interface GuardResult {
  action: Action;
  /** Every raw flag raised by the detector pipeline (for transparency / logging). */
  flagged: Flag[];
  /** Present when `action === 'modify'` — PII redacted or content softened. */
  modifiedText?: string;
  /** Kid-friendly explanation for a block/modify, in Heroco's warm tone. */
  reason?: string;
  /** Notify the parent / route to human review. */
  escalate?: boolean;
}

/**
 * A detector (a "rail"). Rule-based in v0; model-based adapters (Llama Guard,
 * moderation APIs, NSFW image classifiers) slot in behind the same interface.
 */
export interface Detector {
  id: string;
  /** Which stage(s) this detector runs on. */
  stages: Stage[];
  detect(ctx: GuardContext): Promise<Flag[]>;
}

/** A single (threshold, action) decision for one category in one age band. */
export interface PolicyRule {
  /** Minimum flag severity (0..1) at which `action` takes effect. */
  threshold: number;
  action: Action;
  /**
   * Optional severity-graded escalation: when set and a flag's severity is >=
   * `blockAt`, the enforced action becomes `block` regardless of `action`. Lets
   * a soft `modify` category (mild age_inappropriate) still hard-block its
   * hardcore end (obscenity), without a separate category.
   */
  blockAt?: number;
}

/**
 * Policy maps `ageBand → category → { threshold, action }` (per README).
 * Younger bands block more categories at lower thresholds. `fallback` supplies
 * a per-band default for any category that has no explicit rule.
 */
export interface Policy {
  id?: string;
  bands: Record<AgeBand, Partial<Record<RiskCategory, PolicyRule>>>;
  fallback?: Record<AgeBand, PolicyRule>;
}
