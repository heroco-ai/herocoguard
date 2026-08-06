/**
 * ADAPTER STUB — hosted text-moderation API (OpenAI moderation, Anthropic,
 * Perspective API, Azure Content Safety, …).
 *
 * ⚠️ NOT IMPLEMENTED in v0. Same shape as every other `Detector`. Map the
 * provider's category → score response onto HerocoGuard's `RiskCategory` + a 0..1
 * severity inside `detect()`. Returns no flags + warns once until implemented, so
 * it is never mistaken for real coverage.
 */

import type { Detector, GuardContext, Flag, Stage, RiskCategory } from '../../types.js';

export interface ModerationApiConfig {
  provider?: 'openai' | 'anthropic' | 'perspective' | 'azure' | string;
  endpoint?: string;
  apiKey?: string;
  stages?: Stage[];
  /** Optional remap from the provider's labels to HerocoGuard categories. */
  categoryMap?: Record<string, RiskCategory>;
}

let warned = false;

export function createModerationApiDetector(config: ModerationApiConfig = {}): Detector {
  return {
    id: `model.moderation.${config.provider ?? 'generic'}`,
    stages: config.stages ?? ['input', 'output'],
    async detect(_ctx: GuardContext): Promise<Flag[]> {
      if (!warned) {
        // eslint-disable-next-line no-console
        console.warn('[herocoguard] STUB createModerationApiDetector: not implemented — returning no flags. Wire the provider call in detect().');
        warned = true;
      }
      // TODO: call config.endpoint, map provider categories → Flag[] via categoryMap.
      return [];
    },
  };
}
