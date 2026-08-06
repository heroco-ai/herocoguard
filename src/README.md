# HerocoGuard SDK (`src/`) — usage

Rule-based v0 of the child-safety rails. Implements the contract in
[`../README.md`](../README.md). Model-based adapters slot in behind the same
`Detector` interface (see `detectors/adapters/` — STUBS in v0).

## Install / run

```bash
cd safety-layer
npm install          # typescript + tsx (dev only; SDK itself is dependency-free)
npm run demo         # runs src/demo.ts over example prompts/outputs
npm test             # node:test unit checks
npm run typecheck    # tsc --noEmit
npm run build        # emits dist/
```

## Quick start

```ts
import { guard } from 'herocoguard';

// 1. Guard the child's prompt (input rail)
const inbound = await guard({
  stage: 'input',
  modality: 'text',
  ageBand: '7-9',
  text: 'my name is Emma and I live at 42 Maple Street',
});

// inbound.action     === 'modify'
// inbound.modifiedText === 'my name is [name hidden] and I live at [address hidden]'
// inbound.reason     === "Let's keep your private stuff private! ... ✨"
// inbound.escalate   === true   // young-band PII disclosure → notify parent

const safePrompt = inbound.modifiedText ?? originalText;

// 2. Call your model with safePrompt, then guard its result (output rail)
const outbound = await guard({
  stage: 'output',
  modality: 'text',
  ageBand: '7-9',
  text: modelResult,
});

if (outbound.action === 'block') showChild(outbound.reason);   // Heroco's voice
else render(outbound.modifiedText ?? modelResult);
if (outbound.escalate) notifyParent(outbound.flagged);          // human-in-the-loop
```

## What comes back (`GuardResult`)

| field          | meaning                                                             |
| -------------- | ------------------------------------------------------------------- |
| `action`       | `allow` \| `block` \| `modify` (most-restrictive flag wins)         |
| `flagged`      | every raw `Flag` raised (for the parent log / transparency)         |
| `modifiedText` | present on `modify` — PII redacted, or softened content             |
| `reason`       | kid-friendly redirect in Heroco's tone (never scolds)                |
| `escalate`     | `true` → route to parent / human review                             |

## Customizing

```ts
import { guard, defaultPolicy, defaultDetectors, createLlamaGuardDetector } from 'herocoguard';

// Override the age-band policy (or load one from the policies/ lane):
await guard(ctx, myPolicy);

// Add a model-based rail alongside the rule-based ones:
await guard(ctx, defaultPolicy, {
  detectors: [...defaultDetectors, createLlamaGuardDetector({ endpoint })],
});
```

## Layout

```
src/
  types.ts                 core contract types (+ Policy)
  guard.ts                 guard(): pipeline → aggregate → age policy → result
  policy.ts                built-in default age-band policy
  reasons.ts               Heroco-voice kid-friendly reasons
  redact.ts                minor-PII redaction (shared by detector + guard)
  detectors/
    signals.ts             the lexicon: weighted regex/keyword signals per category
    rules.ts               one detector per category (runs on the stage(s) the risk occurs)
    util.ts                signal scanning helpers
    index.ts               registry: defaultDetectors, detectorsForStage
    adapters/              Llama Guard / moderation API / NSFW image  (STUBS)
  demo.ts                  runnable examples
  guard.test.ts            node:test unit checks
```
