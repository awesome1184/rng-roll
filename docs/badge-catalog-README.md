# RNG Roll badge catalogue

Snapshot: 2026-12-08  
Source: `main` branch of `awesome1184/rng-roll`

This export contains **878 property/pattern-based badges**. It intentionally excludes the **271 exact-number-only badges**, so the active catalogue represented by both groups is **1,149 badge definitions**.

## Columns

- **Badge ID / Badge / Category**: source registry identity and grouping.
- **Matching rolls (1B domain)**: source-defined number of rolls satisfying the badge condition in the 0–999,999,999 domain.
- **Rarity / EP**: calculated with `src/shared/epFormula.ts`.
- **Example roll**: a concrete roll matching the badge condition.
- **Explanation**: the badge's source description.
- **Source file**: source pack containing the definition.

## Rarity and EP

For a match count `m`, the game uses:

`p = clamp(m, 1, 1,000,000,000) / 1,000,000,000`  
`b = -log2(p)`  
`EP = round(4 + 0.9 × b^1.5 + 0.000035 × b^7.5)`

Intrinsic rarity thresholds:

| Tier | Probability |
|---|---:|
| Mythic | ≤ 0.0001% |
| Anomaly | ≤ 0.005% |
| Epic | ≤ 0.05% |
| Rare | ≤ 1% |
| Uncommon | ≤ 10% |
| Common | ≤ 35% |
| Trash | > 35% |

This is a source-derived reference export, not a runtime manifest. The CSV does not alter the app or its main branch.
