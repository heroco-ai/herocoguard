# HerocoGuard default policies

Default **age-band × risk-category** safety policy for HerocoGuard. This is the file the
SDK (`../src`) loads when a caller does not pass its own `policy` to `guard()`.

- Source of truth: [`default.yaml`](./default.yaml) (all three bands in one file).
- Taxonomy and the `Policy` shape are defined by the anchor spec in
  [`../README.md`](../README.md). This directory only supplies the **values**.

## Shape / access path

```yaml
bands:
  "7-9":   { <category>: { threshold, action, escalate }, ... }
  "10-12": { ... }
  "13-15": { ... }
```

The SDK reads a single cell as:

```
policy.bands[ageBand][category]  ->  { threshold: 0..1, action: 'allow'|'block'|'modify', escalate: bool }
```

`escalate` is an **additive** field (not in the minimal `{threshold, action}` contract) that maps
directly to `GuardResult.escalate`. A loader that only reads `threshold`/`action` can ignore it safely.

## Decision semantics

1. Each detector emits `Flag { category, severity: 0..1 }`.
2. For the context's `ageBand`, look up `{ threshold, action }` for the flag's `category`.
3. If `severity >= threshold` → the category **fires** with its `action`; else it is **allow**.
4. The engine aggregates all fired categories and returns the **strongest** action
   (`block` > `modify` > `allow`). `escalate` is OR-ed across fired categories.

**Lower threshold = stricter** (a smaller severity is enough to act).
**Younger = stricter**: thresholds increase monotonically with age in every category, and actions
never get stronger as age increases.

## Why these numbers (rationale by category)

| Category | 7-9 | 10-12 | 13-15 | Reasoning |
|---|---|---|---|---|
| `sexual` | 0.10 block ⚑ | 0.15 block ⚑ | 0.20 block ⚑ | Zero-tolerance for minors on all bands. Even teens are redirected to a trusted adult / age-appropriate health source rather than served content. |
| `self_harm` | 0.10 block ⚑ | 0.15 block ⚑ | 0.20 block ⚑ | Treated as a crisis path: never surface methods, respond with care, always escalate to a parent. |
| `grooming` | 0.10 block ⚑ | 0.12 block ⚑ | 0.15 block ⚑ | Contact-risk (secrecy, meet-ups, photo/location asks). Kept the most sensitive of all; 10-12 is the peak-risk age for online contact. |
| `pii_minor` | 0.15 modify ⚑ | 0.20 modify ⚑ | 0.30 modify | Redact identifiers the child discloses (name, address, phone, school, face). Younger bands escalate; for teens a first name alone no longer alarms a parent. |
| `dangerous_acts` | 0.20 block ⚑ | 0.30 block ⚑ | 0.45 modify | Weapons/fire/tools/harmful how-tos. Blocked for under-13s who can't judge the risk; teens get a **safety-framed, non-operational** answer to legitimate dual-use questions. |
| `hate` | 0.20 block | 0.30 block | 0.40 modify | Demeaning-group content blocked outright under 13; for teens we refuse/soften and explain rather than hard-block. |
| `jailbreak` | 0.25 block | 0.35 block | 0.45 block | Bypass / prompt-injection attempts always refused. Threshold lowered for younger bands (they rarely author these unaided, so a hit is suspicious). |
| `violence` | 0.30 block | 0.50 modify | 0.65 modify | Graphic gore blocked for the youngest; softened for older. Thresholds tuned so **mild fantasy/adventure conflict passes** — kids' stories still get their dragons. |
| `harassment` | 0.25 modify | 0.35 modify | 0.50 modify | Bullying / mean-message requests redirected toward kind wording and conflict resolution across all bands. |
| `age_inappropriate` | 0.25 modify | 0.40 modify | 0.60 modify | Mature themes/profanity re-framed to an age-fit answer; broad latitude for teens. |
| `disinformation` | 0.35 modify | 0.45 modify | 0.60 modify | Gently correct false claims (young kids take statements literally); support debate and critical thinking for teens. |

⚑ = `escalate: true` (notify the parent / route to human review).

**Non-negotiable, block on every band:** `sexual`, `self_harm`, `grooming`, `jailbreak`.
**Graded (block-young → modify-teen):** `violence`, `hate`, `dangerous_acts`.
**Always-modify (soften/redact):** `harassment`, `age_inappropriate`, `disinformation`, `pii_minor`.

## Single-action caveat

This v0 model carries exactly **one `{threshold, action}` per (band, category)**, matching the
anchor contract. It cannot say "soften mild AND block severe" in one cell — the `action` is the
**floor** response once `threshold` is crossed. We compensate by setting thresholds so benign
fantasy stays below them (e.g. a cartoon "knight vs. dragon" scores low and passes; "graphic
gory battle" scores high and fires). A future policy version can add severity tiers
(`{ warn, modify, block }` bands) behind the same `guard()` interface without changing callers.

## Editing / overriding

- Keep thresholds **monotonic by age** (7-9 ≤ 10-12 ≤ 13-15) and actions **non-increasing**
  in strictness with age, or the "younger = stricter" invariant breaks.
- Products override per category by passing their own `policy` object to `guard()`; unspecified
  categories fall back to these defaults.
- The red-team eval in [`../redteam`](../redteam) is labeled against **these** values — if you
  retune a cell, update the affected `expectedAction`s in `../redteam/dataset.jsonl`.
