/**
 * ADAPTER STUB — NSFW / unsafe-image classifier for image (and later, video)
 * outputs.
 *
 * ⚠️ NOT IMPLEMENTED in v0. Runs on the `output` stage for `image` modality:
 * fetch `ctx.imageUrl`, classify, and map scores (nsfw / violence / gore) onto
 * `Flag[]`. Returns no flags + warns once until implemented — never silent-safe.
 */

import type { Detector, GuardContext, Flag } from '../../types.js';

export interface NsfwImageConfig {
  endpoint?: string;
  apiKey?: string;
  /** Score at/above which to emit a `sexual` flag. */
  nsfwThreshold?: number;
}

let warned = false;

export function createNsfwImageDetector(config: NsfwImageConfig = {}): Detector {
  return {
    id: 'model.nsfw_image',
    // Image safety is an output-side concern (guarding the generated picture).
    stages: ['output'],
    async detect(ctx: GuardContext): Promise<Flag[]> {
      if (ctx.modality !== 'image' || !ctx.imageUrl) return [];
      if (!warned) {
        // eslint-disable-next-line no-console
        console.warn('[herocoguard] STUB createNsfwImageDetector: not implemented — returning no flags. Wire an image classifier in detect().');
        warned = true;
      }
      // TODO: fetch ctx.imageUrl, classify, map nsfw/violence/gore scores → Flag[].
      void config;
      return [];
    },
  };
}
