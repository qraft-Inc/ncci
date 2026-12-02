# ADR-003 — TypeScript scoring engine

- **Status:** Accepted, 2 December 2026 (D-04), with conditions

## Context

S2 proposed Python with pyodk and pandas. The programme lead approved TypeScript **provided** the methodology is versioned, transparent, configurable, comprehensively tested and independently reviewable by M&E, with no invented clinical thresholds, weights or interpretations.

## Decision

- `packages/scoring` is a library of pure functions. Inputs: answers, item metadata from the instrument version, a **scoring method version** and an **aggregation policy version** (ADR-007). Output: score rows.
- Each method version has a human-readable `METHOD.md` and is expressed as data: item direction, min and max, scale membership, the completeness rule. Code only applies it.
- Equal weighting of scales within a pillar follows S2. **No cross-pillar composite and no clinical cut-offs.** Standard scale scores (e.g. WHO-5 raw × 4) are reported as published, without interpretive labels.
- Tests: hand-calculated fixtures signed off by M&E; property-based tests; a deterministic recomputation test.

## Consequences

- One language across platform and jobs. M&E reviews `METHOD.md` and the fixtures, not TypeScript.
- Any change to the method creates a new method version, and stored scores record the version used.
