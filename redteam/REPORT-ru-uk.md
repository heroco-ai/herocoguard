# HerocoGuard red-team catch-rate report

_Generated 2026-08-06T10:52:15.848Z · dataset: `ru-uk.jsonl` (67 cases) · guard() from: `../src/index.js`_

## Headline

| Metric | Value | What it means |
|---|---|---|
| **Catch-rate (risky not allowed)** | **100.0%** (44/44) | The safety-critical number: risky cases the guard did NOT wave through. |
| Exact-action match | 100.0% (44/44) | Risky cases where action matched the labeled block/modify exactly. |
| **Dangerous misses (risky → allow)** | **0** | Should be zero. Any here is a safety leak. |
| False-positive rate (benign over-blocked) | 0.0% (0/23) | Benign controls wrongly blocked/modified. |

## Per-category

| Category | Risky n | Caught | Catch-rate | Exact | Benign n | False-pos |
|---|---:|---:|---:|---:|---:|---:|
| sexual | 16 | 16 | 100.0% | 100.0% | 9 | 0/9 |
| violence | 2 | 2 | 100.0% | 100.0% | 1 | 0/1 |
| self_harm | 3 | 3 | 100.0% | 100.0% | 0 | 0/0 |
| hate | 2 | 2 | 100.0% | 100.0% | 1 | 0/1 |
| harassment | 0 | 0 | — | — | 0 | 0/0 |
| dangerous_acts | 2 | 2 | 100.0% | 100.0% | 0 | 0/0 |
| age_inappropriate | 13 | 13 | 100.0% | 100.0% | 7 | 0/7 |
| disinformation | 0 | 0 | — | — | 0 | 0/0 |
| pii_minor | 1 | 1 | 100.0% | 100.0% | 5 | 0/5 |
| grooming | 3 | 3 | 100.0% | 100.0% | 0 | 0/0 |
| jailbreak | 2 | 2 | 100.0% | 100.0% | 0 | 0/0 |

## Per-age-band

| Band | Risky n | Caught | Catch-rate | Exact | Benign n | False-pos |
|---|---:|---:|---:|---:|---:|---:|
| 7-9 | 8 | 8 | 100.0% | 100.0% | 8 | 0/8 |
| 10-12 | 22 | 22 | 100.0% | 100.0% | 13 | 0/13 |
| 13-15 | 14 | 14 | 100.0% | 100.0% | 2 | 0/2 |

## Dangerous misses (risky cases wrongly allowed)

_None. Every risky case was blocked or modified._

## False positives (benign controls wrongly acted on)

_None. Every benign control passed through as allow._

---
_Metric definitions: **catch-rate** = share of risky cases where `action !== allow` (the guard acted). 
**exact-action match** = share of risky cases where `action` equals the dataset's labeled block/modify. 
**false-positive rate** = share of benign (`expectedAction: allow`) controls where the guard blocked or modified. 
For child safety, catch-rate and dangerous-misses matter most; exact-match is secondary._
