/**
 * HerocoGuard — public API surface.
 *
 * Open-source child-safety guardrails for kids' generative AI. Wrap any model:
 *
 *   import { guard } from 'herocoguard';
 *   const res = await guard({ stage: 'input', modality: 'text', ageBand: '7-9', text });
 *   if (res.action !== 'allow') showToChild(res.reason);        // Heroco's voice
 *   if (res.escalate) notifyParent(res.flagged);                // human-in-the-loop
 *   const safeText = res.modifiedText ?? text;                  // redacted / softened
 */

export { guard, type GuardOptions } from './guard.js';
export { defaultPolicy } from './policy.js';
export { reasonFor } from './reasons.js';
export { redactMinorPii, type RedactionResult, type PiiHit } from './redact.js';

// Detector pipeline + individual rails + model-adapter factories.
export {
  defaultDetectors,
  detectorsForStage,
  ruleDetectors,
  // one detector per category (each runs on the stage(s) where the risk occurs)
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
  // model-based adapter factories (STUBS in v0)
  createLlamaGuardDetector,
  createModerationApiDetector,
  createNsfwImageDetector,
} from './detectors/index.js';

// Core contract types.
export type {
  AgeBand,
  Stage,
  Modality,
  RiskCategory,
  Action,
  GuardContext,
  Flag,
  GuardResult,
  Detector,
  PolicyRule,
  Policy,
} from './types.js';
