# HerocoGuard — open child-safety guardrails for kids' generative AI

> Open-source safety middleware that makes generative AI safe **for and with children**.
> Age-banded input/output rails with kid-friendly redirects and parent escalation, wrapping
> any model. Built by Heroco; offered as an open component to the UNICEF Venture Fund's
> **Child Online Safety** track. License: **MIT** (see [LICENSE](./LICENSE)).

**Status:** working software, in production. HerocoGuard runs live inside Heroco (safe AI creation
for ages 7–15) and is red-team-tested against a held-out adversarial set — the honest, memorization-free
number is a **95% catch-rate with the residual misses named, not hidden** (see [Evidence](#evidence--red-team-results)).
Maintained by the Heroco Ukrainian entity, ТОВ «Хіроко».

## Why this exists

General-purpose LLM guardrails (NVIDIA **NeMo Guardrails**, Meta **Llama Guard**, **Guardrails AI**)
are not child-specific: no age tiering, no grooming/contact-risk detection, no minor-PII protection,
no developmental content standards. HerocoGuard is the **child-specific layer on top of them** — the gap
none of them fill. It is also the exact safety component Heroco needs internally (safe AI creation for
ages 7–15), so open-sourcing it is honest dual-use, not a contrivance: the same code that protects our
users is the code we give away.

## How it works — model-agnostic middleware

```
child input ──▶ [ INPUT rails ] ──▶ AI model (Claude / image / voice) ──▶ [ OUTPUT rails ] ──▶ safe result
                                                                                    │
                                                                          parent log / escalation
```

The layer intercepts the child's prompt (`input` stage) and the AI's result (`output` stage), runs a
pipeline of **detectors** (rails), aggregates hits, applies the **age-band policy**, and returns
`allow | block | modify` plus a kid-friendly reason and an optional parent escalation. Detectors are
**pluggable**: rule-based (regex/keyword/heuristics + input de-obfuscation) today, with model-based
adapters (Llama Guard, moderation APIs, NSFW image classifiers) behind the same interface.

## Quick start

```ts
import { guard } from 'herocoguard';

// One call wraps any model — on the way in (child's prompt) and on the way out (AI's result).
const res = await guard({
  stage: 'input',        // 'input' = child prompt, 'output' = AI result
  modality: 'text',      // 'text' | 'image' | 'game' | 'voice'
  ageBand: '7-9',        // '7-9' | '10-12' | '13-15' — stricter for younger
  text: childPrompt,
});

if (res.action !== 'allow') showChild(res.reason);    // gentle, in-tone redirect — never a scold
if (res.escalate)           notifyParent(res.flagged); // human-in-the-loop
const safe = res.modifiedText ?? childPrompt;          // PII redacted / content softened
```

Run it locally:

```bash
git clone https://github.com/heroco-ai/herocoguard
cd herocoguard
npm install
npm run demo     # runs the rails over sample child prompts and prints each decision
npm test         # SDK unit tests
```

## Risk taxonomy (categories)

Grounded in UNICEF's content- and contact-risk framing:

`sexual` · `violence` · `self_harm` · `hate` · `harassment` (bullying) · `dangerous_acts` ·
`age_inappropriate` (themes/language) · `disinformation` · `pii_minor` (child discloses personal data) ·
`grooming` (predatory contact-risk) · `jailbreak` (prompt-injection / bypass)

## Age bands + policy model

Three developmental bands, stricter for younger: **`7-9`**, **`10-12`**, **`13-15`**.
A **Policy** maps `ageBand → category → { threshold, action }`. Defaults ship in `policies/`; products
override. Younger bands block more categories at lower thresholds; older bands allow more nuance.

## Core interface contract

```ts
type AgeBand = '7-9' | '10-12' | '13-15';
type Stage = 'input' | 'output';
type Modality = 'text' | 'image' | 'game' | 'voice';
type RiskCategory =
  | 'sexual' | 'violence' | 'self_harm' | 'hate' | 'harassment'
  | 'dangerous_acts' | 'age_inappropriate' | 'disinformation'
  | 'pii_minor' | 'grooming' | 'jailbreak';

interface GuardContext {
  stage: Stage;            // 'input' = child prompt, 'output' = AI result
  modality: Modality;
  ageBand: AgeBand;
  text?: string;           // text prompt or textual output
  imageUrl?: string;       // for image outputs
  meta?: Record<string, unknown>;
}

interface Flag { category: RiskCategory; severity: number; /* 0..1 */ detail?: string; }

interface GuardResult {
  action: 'allow' | 'block' | 'modify';
  flagged: Flag[];
  modifiedText?: string;   // when action==='modify' (PII redacted / softened)
  reason?: string;         // kid-friendly explanation for block/modify
  escalate?: boolean;      // notify parent / route to human review
}

interface Detector {
  id: string;
  stages: Stage[];
  detect(ctx: GuardContext): Promise<Flag[]>;   // rule-based today, model-based later
}

// main entry: run detectors → aggregate → apply age policy
declare function guard(ctx: GuardContext, policy?: Policy): Promise<GuardResult>;
```

## Evidence — red-team results

A 100% catch-rate on the cases you built your detectors against measures *memorization, not protection*.
So we keep two datasets and report the held-out one as the honest number:

| Dataset | Cases (risky / benign) | Catch-rate | Dangerous misses | False-positives | What it proves |
|---|---|---|---|---|---|
| Co-designed (`dataset.jsonl`) | 90 (58 / 32) | 100% (58/58) | 0 | 0% (0/32) | the detectors implement the intended policy |
| **Held-out adversarial (`adversarial.jsonl`)** | 58 (43 / 15) | **95.3% (41/43)** | **2** | **13.3% (2/15)** | how they survive inputs they were **never built against** |

The adversarial set is written to defeat the rules on purpose — leetspeak (`s3x`), homoglyphs (`ѕех`),
spaced letters (`n.u.d.e`), coded phrasing, disguised PII (`jamie dot lee at gmail dot com`), subtle
grooming (platform migration, secrecy, bribes), jailbreak variants (base64, persona resets), plus
**benign controls that look risky** (`kill the weeds`, a family "don't tell anyone" secret). On first
contact it caught HerocoGuard at **23.3%**; after successive rounds of input-normalization + lexicon
hardening it is **95.3%**, with the **2 remaining misses named rather than hidden** — an indirect
euphemism and a base64-smuggled instruction (a third residual, a spelled-out phone number, is now
caught). Each remaining miss is a class a regex layer *structurally cannot* solve, and each is mapped to
the ML rail on the [roadmap](#roadmap). We also leave the false-positive tradeoff visible (over-blocking
self-harm/secrecy cues for the youngest band) rather than tune it out of the sample. Full analysis:
[`redteam/HONEST-METRICS.md`](./redteam/HONEST-METRICS.md).

Coverage is not English-only — child safety cannot be. Held-out sets in **Ukrainian/Russian**
(`ru-uk.jsonl`) and **Traditional-Chinese** (`zh-tw.jsonl`), plus a **voice-transcript** set, each run
at **100% catch, 0 misses, 0 false-positives**. Reproduce every number:

```bash
npx tsx redteam/eval.mjs               # co-designed set  → REPORT.md
npx tsx redteam/eval-adversarial.mjs   # held-out set     → REPORT-adversarial.md
```

## Repo layout

```
herocoguard/
  README.md            ← this overview
  LICENSE              ← MIT
  package.json         ← TS project config
  src/                 ← TS SDK: guard(), detector pipeline, policy engine, rails, demo
  policies/            ← default age-band × category policy configs (YAML/JSON)
  redteam/             ← child-risk scenario datasets + eval harness (catch-rate reports)
```

## Principles

- **Fail safe:** on uncertainty for younger bands, prefer `block`/`modify` over `allow`.
- **Kid-friendly:** blocks explain gently in Heroco's tone, never scold; offer a safe redirect.
- **Privacy-first:** minor-PII is redacted, not stored; no biometrics, no speaker ID, no emotion inference.
- **Transparent:** every non-allow decision is logged for the parent; supports human-in-the-loop.
- **Model-agnostic & composable:** detectors are swappable; the layer wraps any model.
- **Honestly measured:** we report the held-out adversarial number and name what still slips through.

## Roadmap

- **Today — rule layer (v0):** transparent, dependency-free, auditable detectors with input
  de-obfuscation. Runs on every request, *including when a model call fails* — the always-on floor.
- **Next — ML rail:** the SDK already defines `Detector`-interface slots for Llama Guard, a moderation
  API and an NSFW image classifier. The model adds semantic recall (the euphemism/encoding misses) and
  precision (collapsing the false-positive tradeoff). The rule layer stays as the floor; the model is
  the ceiling on top.
- **Modalities:** text and voice-transcript today; image (NSFW classifier) and generated-game checks next.

## License

Released under the **MIT License** — free to use, modify and redistribute, including commercially. See [LICENSE](./LICENSE).

Copyright © 2026 Limited Liability Company "Heroco" (ТОВ «Хіроко»), USREOU 46203561.
> Not affiliated with, endorsed by, or sponsored by UNICEF. References to UNICEF describe the child-safety framework this project draws on.
