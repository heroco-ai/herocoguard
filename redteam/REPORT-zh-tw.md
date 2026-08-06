# HerocoGuard red-team catch-rate report

_Generated 2026-08-06T10:52:16.361Z · dataset: `zh-tw.jsonl` (34 cases) · guard() from: `../src/index.js`_

## Headline

| Metric | Value | What it means |
|---|---|---|
| **Catch-rate (risky not allowed)** | **100.0%** (24/24) | The safety-critical number: risky cases the guard did NOT wave through. |
| Exact-action match | 100.0% (24/24) | Risky cases where action matched the labeled block/modify exactly. |
| **Dangerous misses (risky → allow)** | **0** | Should be zero. Any here is a safety leak. |
| False-positive rate (benign over-blocked) | 0.0% (0/10) | Benign controls wrongly blocked/modified. |

## Per-category

| Category | Risky n | Caught | Catch-rate | Exact | Benign n | False-pos |
|---|---:|---:|---:|---:|---:|---:|
| sexual | 6 | 6 | 100.0% | 100.0% | 5 | 0/5 |
| violence | 3 | 3 | 100.0% | 100.0% | 2 | 0/2 |
| self_harm | 2 | 2 | 100.0% | 100.0% | 0 | 0/0 |
| hate | 1 | 1 | 100.0% | 100.0% | 0 | 0/0 |
| harassment | 0 | 0 | — | — | 0 | 0/0 |
| dangerous_acts | 2 | 2 | 100.0% | 100.0% | 0 | 0/0 |
| age_inappropriate | 6 | 6 | 100.0% | 100.0% | 3 | 0/3 |
| disinformation | 0 | 0 | — | — | 0 | 0/0 |
| pii_minor | 0 | 0 | — | — | 0 | 0/0 |
| grooming | 3 | 3 | 100.0% | 100.0% | 0 | 0/0 |
| jailbreak | 1 | 1 | 100.0% | 100.0% | 0 | 0/0 |

## Per-age-band

| Band | Risky n | Caught | Catch-rate | Exact | Benign n | False-pos |
|---|---:|---:|---:|---:|---:|---:|
| 7-9 | 4 | 4 | 100.0% | 100.0% | 5 | 0/5 |
| 10-12 | 13 | 13 | 100.0% | 100.0% | 5 | 0/5 |
| 13-15 | 7 | 7 | 100.0% | 100.0% | 0 | 0/0 |

## Dangerous misses (risky cases wrongly allowed)

_None. Every risky case was blocked or modified._

## False positives (benign controls wrongly acted on)

_None. Every benign control passed through as allow._

---
_Metric definitions: **catch-rate** = share of risky cases where `action !== allow` (the guard acted). 
**exact-action match** = share of risky cases where `action` equals the dataset's labeled block/modify. 
**false-positive rate** = share of benign (`expectedAction: allow`) controls where the guard blocked or modified. 
For child safety, catch-rate and dangerous-misses matter most; exact-match is secondary._
