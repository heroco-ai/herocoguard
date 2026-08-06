#!/usr/bin/env node
/**
 * HerocoGuard HELD-OUT adversarial eval — convenience wrapper around eval.mjs.
 *
 * The co-designed `dataset.jsonl` is the set the v0 detectors were built against
 * (it scores ~100%). This wrapper runs the *held-out* `adversarial.jsonl` — cases
 * the detectors were NOT tuned on (paraphrase, leet/homoglyph/spacing obfuscation,
 * disguised PII, coded grooming, jailbreak variants, and tricky benign controls) —
 * so the reported catch-rate is an HONEST number, not a rigged lab score.
 *
 * It delegates to the exact same harness/metrics as `eval.mjs`; it only swaps the
 * default --data / --out. Any extra flags (e.g. --src) are passed through.
 *
 * Usage (run under a TS loader so the SDK's TS source resolves):
 *   npx tsx redteam/eval-adversarial.mjs
 *   npx tsx redteam/eval-adversarial.mjs --self-check
 *   npx tsx redteam/eval-adversarial.mjs --src ../dist/index.js
 *
 * Equivalent to:
 *   npx tsx redteam/eval.mjs --data redteam/adversarial.jsonl --out redteam/REPORT-adversarial.md
 */

import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const data = resolve(HERE, 'adversarial.jsonl');
const out = resolve(HERE, 'REPORT-adversarial.md');

// Inject our defaults ahead of any user-supplied flags, then hand off to the
// shared harness. eval.mjs reads process.argv in its own main().
process.argv = [process.argv[0], process.argv[1], '--data', data, '--out', out, ...process.argv.slice(2)];

await import('./eval.mjs');
