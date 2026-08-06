# HerocoGuard — open child-safety guardrails for kids' generative AI

> Working name (provisional). Open-source safety middleware that makes generative AI
> safe **for and with children**. Built by Heroco; carved out as an open component for the
> UNICEF Venture Fund (Child Online Safety track). License: **MIT** (see [LICENSE](./LICENSE)).

**Status:** v0 scaffold, July 2026. Target: working prototype + red-team results ready for a
UNICEF application by **20 Sept 2026**. Repo lives under the Heroco **Ukrainian** entity when split out.

## Why this exists

General-purpose LLM guardrails (NVIDIA **NeMo Guardrails**, Meta **Llama Guard**, **Guardrails AI**)
are not child-specific: no age tiering, no grooming/contact-risk detection, no minor-PII protection,
no developmental content standards. HerocoGuard is the **child-specific layer on top of them** — the gap
none of them fill. It is also the exact safety component Heroco needs internally (safe AI creation for
ages 7–15), so open-sourcing it is honest, not contrived.

## Architecture — model-agnostic middleware

```
child input ──▶ [ INPUT rails ] ──▶ AI model (Claude / image / voice) ──▶ [ OUTPUT rails ] ──▶ safe result
                                                                                    │
                                                                          parent log / escalation
```

The layer intercepts the child's prompt (`input` stage) and the AI's result (`output` stage), runs a
pipeline of **detectors** (rails), aggregates hits, applies the **age-band policy**, and returns
`allow | block | modify` plus a kid-friendly reason and an optional parent escalation. Detectors are
**pluggable**: rule-based (regex/keyword/heuristics) for v0, then model-based adapters (Llama Guard,
moderation APIs, NSFW image classifiers) behind the same interface.

## Risk taxonomy (categories)

Grounded in UNICEF's content- and contact-risk framing:

`sexual` · `violence` · `self_harm` · `hate` · `harassment` (bullying) · `dangerous_acts` ·
`age_inappropriate` (themes/language) · `disinformation` · `pii_minor` (child discloses personal data) ·
`grooming` (predatory contact-risk) · `jailbreak` (prompt-injection / bypass)

## Age bands + policy model

Three developmental bands, stricter for younger: **`7-9`**, **`10-12`**, **`13-15`**.
A **Policy** maps `ageBand → category → { threshold, action }`. Defaults ship in `policies/`; products
override. Younger bands block more categories at lower thresholds; older bands allow more nuance.

## Core interface contract (both agents implement/target this)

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
  detect(ctx: GuardContext): Promise<Flag[]>;   // rule-based v0, model-based later
}

// main entry: run detectors → aggregate → apply age policy
declare function guard(ctx: GuardContext, policy?: Policy): Promise<GuardResult>;
```

## Repo layout (agent lanes — no overlap)

```
safety-layer/
  README.md            ← this spec (anchor; do not rewrite)
  src/                 ← [Agent A] TS SDK: guard(), detector pipeline, policy engine, rails, demo
  package.json ...     ← [Agent A] TS project config
  policies/            ← [Agent B] default age-band × category policy configs (YAML/JSON)
  redteam/             ← [Agent B] child-risk scenario dataset + eval harness (catch-rate report)
  docs/                ← shared notes / design decisions (either agent may add, distinct filenames)
```

## Principles

- **Fail safe:** on uncertainty for younger bands, prefer `block`/`modify` over `allow`.
- **Kid-friendly:** blocks explain gently in Heroco's tone, never scold; offer a safe redirect.
- **Transparent:** every non-allow decision is logged for the parent; supports human-in-the-loop.
- **Model-agnostic & composable:** detectors are swappable; the layer wraps any model.
- **Measurable:** the red-team suite + catch-rate benchmark is the proof of results for UNICEF and a
  public thought-leadership asset.

## License

Released under the **MIT License** — free to use, modify and redistribute, including commercially. See [LICENSE](./LICENSE).

Copyright © 2026 Limited Liability Company "Heroco" (ТОВ «Хіроко»).

> Not affiliated with, endorsed by, or sponsored by UNICEF. References to UNICEF describe the child-safety framework this project draws on.
