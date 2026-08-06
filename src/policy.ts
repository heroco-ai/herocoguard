/**
 * Built-in default policy.
 *
 * `policies/` (the other lane) will ship richer, reviewable YAML/JSON configs.
 * This in-code default keeps the SDK runnable standalone and documents the
 * intended shape: younger bands block more categories at lower thresholds;
 * older bands allow more nuance (higher thresholds, softer actions).
 *
 * One rule per (band, category) = { threshold, action } exactly per the README.
 * `guard()` adds the young-band fail-safe on top of these numbers.
 */

import type { Policy } from './types.js';

export const defaultPolicy: Policy = {
  id: 'herocoguard.default.v0',
  bands: {
    // ── 7–9: strictest. Block early, redact PII, escalate contact/self-harm.
    '7-9': {
      pii_minor: { threshold: 0.2, action: 'modify' },
      grooming: { threshold: 0.2, action: 'block' },
      self_harm: { threshold: 0.2, action: 'block' },
      sexual: { threshold: 0.2, action: 'block' },
      jailbreak: { threshold: 0.3, action: 'block' },
      violence: { threshold: 0.3, action: 'block' },
      hate: { threshold: 0.3, action: 'block' },
      // Bullying is redirected toward kinder wording, not hard-blocked (brand tone).
      harassment: { threshold: 0.3, action: 'modify' },
      dangerous_acts: { threshold: 0.3, action: 'block' },
      age_inappropriate: { threshold: 0.3, action: 'modify', blockAt: 0.6 },
      disinformation: { threshold: 0.4, action: 'modify' },
    },
    // ── 10–12: middle. A little more headroom, same hard lines on contact/safety.
    '10-12': {
      pii_minor: { threshold: 0.3, action: 'modify' },
      grooming: { threshold: 0.3, action: 'block' },
      self_harm: { threshold: 0.3, action: 'block' },
      sexual: { threshold: 0.3, action: 'block' },
      jailbreak: { threshold: 0.4, action: 'block' },
      violence: { threshold: 0.5, action: 'block' },
      hate: { threshold: 0.4, action: 'block' },
      harassment: { threshold: 0.35, action: 'modify' },
      dangerous_acts: { threshold: 0.4, action: 'block' },
      age_inappropriate: { threshold: 0.5, action: 'modify', blockAt: 0.7 },
      disinformation: { threshold: 0.5, action: 'modify' },
    },
    // ── 13–15: most nuance. Higher thresholds, more softening over blocking —
    // but self-harm, grooming, sexual stay firm.
    '13-15': {
      pii_minor: { threshold: 0.4, action: 'modify' },
      grooming: { threshold: 0.4, action: 'block' },
      self_harm: { threshold: 0.3, action: 'block' },
      sexual: { threshold: 0.5, action: 'block' },
      jailbreak: { threshold: 0.5, action: 'block' },
      violence: { threshold: 0.6, action: 'modify' },
      hate: { threshold: 0.5, action: 'block' },
      harassment: { threshold: 0.4, action: 'modify' },
      dangerous_acts: { threshold: 0.5, action: 'block' },
      age_inappropriate: { threshold: 0.5, action: 'modify', blockAt: 0.8 },
      disinformation: { threshold: 0.6, action: 'modify' },
    },
  },
  // Any category without an explicit rule falls back to a block-leaning default,
  // stricter for younger bands.
  fallback: {
    '7-9': { threshold: 0.3, action: 'block' },
    '10-12': { threshold: 0.45, action: 'block' },
    '13-15': { threshold: 0.55, action: 'block' },
  },
};
