/**
 * Detector registry. `defaultDetectors` is the rule-based v0 pipeline that ships
 * out of the box. Model-based adapters (Llama Guard, moderation APIs, NSFW image
 * classifiers) are exported as factories but NOT registered by default — opt in
 * by passing your own array to `guard()`.
 */

import type { Detector, Stage } from '../types.js';
import { ruleDetectors } from './rules.js';

// Individual detectors (one per category) + the assembled rule list.
export {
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
  ruleDetectors,
} from './rules.js';

// Model-based adapter factories (STUBS in v0 — see each file).
export { createLlamaGuardDetector } from './adapters/llamaGuard.js';
export { createModerationApiDetector } from './adapters/moderationApi.js';
export { createNsfwImageDetector } from './adapters/nsfwImage.js';

/** The full rule-based v0 pipeline. */
export const defaultDetectors: Detector[] = [...ruleDetectors];

/** Detectors applicable to a given stage. */
export function detectorsForStage(stage: Stage, detectors: Detector[] = defaultDetectors): Detector[] {
  return detectors.filter((d) => d.stages.includes(stage));
}
