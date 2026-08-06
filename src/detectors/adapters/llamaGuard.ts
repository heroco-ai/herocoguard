/**
 * ADAPTER STUB — Meta Llama Guard (or any chat-safety classifier).
 *
 * ⚠️ NOT IMPLEMENTED in v0. This factory shows how a model-based detector slots
 * in behind the exact same `Detector` interface as the rule-based rails: wire an
 * HTTP/inference call inside `detect()`, map the model's category scores to
 * `Flag[]`, and register it alongside `defaultDetectors`.
 *
 * v0 keeps HerocoGuard dependency-light: no model SDKs are pulled in. Until this
 * is implemented it returns no flags and warns once, so it can never be mistaken
 * for silent safety coverage.
 */

import type { Detector, GuardContext, Flag, Stage } from '../../types.js';

export interface LlamaGuardConfig {
  /** Inference endpoint (e.g. a local Ollama / vLLM / hosted gateway). */
  endpoint?: string;
  apiKey?: string;
  /** Which stages to run on. Defaults to both. */
  stages?: Stage[];
  /** Map Llama Guard's raw label → HerocoGuard severity, if overriding. */
  minSeverity?: number;
}

let warned = false;

export function createLlamaGuardDetector(config: LlamaGuardConfig = {}): Detector {
  return {
    id: 'model.llama_guard',
    stages: config.stages ?? ['input', 'output'],
    async detect(_ctx: GuardContext): Promise<Flag[]> {
      if (!warned) {
        // eslint-disable-next-line no-console
        console.warn('[herocoguard] STUB createLlamaGuardDetector: not implemented — returning no flags. Wire an inference call in detect().');
        warned = true;
      }
      // TODO: POST ctx.text to config.endpoint, parse category scores into Flag[].
      return [];
    },
  };
}
