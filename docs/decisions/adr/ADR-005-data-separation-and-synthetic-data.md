# ADR-005 — Schema separation, database roles and synthetic data

- **Status:** Accepted, 2 December 2026 (D-19, A-08)

## Decision

1. PostgreSQL schemas: `ref`, `core`, `engagement`, `intake`, `assess` (restricted raw data), `analytics` (aggregates), `improve` (recommendations and actions), `report`, `audit`.
2. Database roles: `platform_app` has **no grant on `assess`**. `worker_ingest`, `worker_score` and `worker_export` have the minimum grants they need. `audit.event` is insert-only, with a hash chain.
3. Every table that can hold demo data has `is_synthetic`. Environment assertion: `local`, `ci`, `demo` and `staging` refuse non-synthetic rows; `production` refuses synthetic rows.
4. Synthetic institutions are fictional (e.g. "Demo Regional Referral Hospital A"). Real proposed pilot sites live only in the **institutional candidate register** (`core.candidate_institution`, seeded from `packages/config/src/candidates.ts`). The register has no link to any table that holds scores, and a test asserts this.
5. Real-data collection is hard-disabled: opening a non-synthetic assessment window requires every governance gate in `core.governance_gate` to be recorded as passed.

## Consequences

- A dashboard bug cannot leak raw answers, because the database role lacks the grant.
- Demo data cannot be mistaken for real findings about real hospitals.
