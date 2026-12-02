# ADR-007 — Versioned aggregation (disclosure-control) policy

- **Status:** Accepted, 2 December 2026 (D-11). **The threshold value is provisional.**

## Context

Leadership and oversight receive aggregated findings only. The minimum cell size of 5 is provisional; the final value comes from the data-governance and methodology review. The engine must adopt the approved policy without major code changes, and resist: repeated filtering, small-group disclosure, cross-tabulation, subtraction/differencing, identifiable free text, metadata-based identification and unauthorised export.

## Decision

An aggregation policy is a **versioned, approved data record** (`ref.aggregation_policy`, mirrored in `packages/config/src/aggregation.ts`):

```ts
{
  id: "agg-0.1-provisional",
  status: "provisional",          // provisional | approved | retired
  minCellSize: 5,                 // provisional value
  secondarySuppression: { minHiddenCells: 2, minHiddenTotal: 5 },
  maxBreakdownDimensions: 1,      // no cross-tabulation
  allowedDimensions: ["department", "cadre"],
  minGroupsForBreakdown: 3,       // fewer groups: breakdown withheld
  roundCountsTo: null,            // optional rounding of displayed n
  allowFreeText: false,
  queryBudgetPerUserPerWave: 50,
  showNForSuppressed: false,
}
```

| Attack | Control |
|---|---|
| Small groups | `minCellSize` applied in the scoring job; suppressed rows store no value, CI or n |
| Subtraction / differencing | Secondary suppression; n hidden for suppressed cells |
| Cross-tabulation | `maxBreakdownDimensions: 1`; only `allowedDimensions` |
| Repeated filtering | Dashboards offer only **precomputed** breakdowns, never ad-hoc filters; per-user query budget and audit |
| Free text | No free-text items (`allowFreeText: false`); form lint enforces it |
| Metadata | Ingest allow-list (ODK_INTEGRATION) |
| Unauthorised export | Respondent-level exports are analyst-only, MFA re-prompted, audited, expiring |

The scoring job stamps `aggregation_policy_id` on every score row.

## Consequences

- Changing the threshold means a new policy version and a re-score, not a code change.
- Some breakdowns will be withheld at small facilities. This is intended.
