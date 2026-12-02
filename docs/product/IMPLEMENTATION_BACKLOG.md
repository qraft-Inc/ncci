# Implementation Backlog — Release 1 and M0

| | |
|---|---|
| Status | **v0.2 — Sprint 0 in progress (2 December 2026).** Live status per feature: [FEATURE_STATUS.md](FEATURE_STATUS.md). |
| Sizing | S ≤ 1 day · M 2–3 days · L 4–5 days |
| Related | [MVP scope](MVP_SCOPE.md) §4 · [Mbarara demo](MBARARA_DEMONSTRATION.md) · [Acceptance](ACCEPTANCE_CRITERIA.md) |

Story IDs are stable. "M0" marks stories needed for the Mbarara demonstration.

## Sprint 0 — Foundation (2–4 Dec)

| ID | Story | Size | M0 |
|---|---|---|---|
| E0-01 | Recoverable baseline: commit current state, tag `baseline/pre-sprint0`. | S | ✓ |
| E0-02 | npm-workspaces monorepo; move the Astro site to `apps/web/` with `git mv` (history, URLs, assets and design preserved); root scripts. | M | ✓ |
| E0-03 | Shared `tsconfig.base.json`; strict mode; `.gitattributes` (LF); `.editorconfig`; `.nvmrc`. | S | ✓ |
| E0-04 | `packages/config`: pillars (SOT-01/02), systems (SOT-03), cycle (SOT-04), packages (SOT-05), engagement stages (SOT-08), programme policy (SOT-07), branding (SOT-10), domains (SOT-11), aggregation policy (ADR-007), candidate register (SOT-16); unit tests asserting SOT invariants. | M | ✓ |
| E0-05 | `packages/design-tokens`: NCCI palette, typography and spacing as a CSS theme consumed by Astro (and Next.js later). | S | ✓ |
| E0-06 | `packages/db`: SQL migrations (Drizzle typed layer moved to Sprint 1, E1-01) for `ref`, `core`, `engagement`, `intake`, `assess`, `analytics`, `improve`, `report`, `audit`; DB roles and grants; RLS on analytics; integrity triggers; migration runner; PGlite test harness. | L | ✓ |
| E0-07 | DB tests: migrations apply cleanly; `platform_app` cannot read `assess`; audit is append-only; forbidden columns absent; candidate register unlinked to scores; suppressed-is-null; real-data gate. | M | ✓ |
| E0-08 | `packages/authz`: role catalogue, permission matrix as code, scope checks, separation-of-duties rules; exhaustive tests. | M | ✓ |
| E0-09 | `packages/synthetic-data`: deterministic generator (fictional institutions of every type, departments incl. small ones, users per role, engagement at several stages, readiness, recommendations, actions; survey responses moved to Sprint 1); `is_synthetic`; tests for determinism and the absence of real names. | L | ✓ |
| E0-10 | Website: Pillar II renamed via config; "Republic of Uganda" removed; configurable partner branding (off); `nccipartners.com`; self-hosted fonts; the 3/2/1 table replaced by configurable packages; pillar order no longer implies mandatory sequence. | M | ✓ |
| E0-11 | Keycloak realm as code (`infra/keycloak/ncci-realm.json`), Docker Compose for local services (Postgres, Keycloak, Mailpit); no secrets. | M | ✓ |
| E0-12 | CI (GitHub Actions): install, type-check, unit + DB tests, build web. Workflow written; first run happens on the first push. | S | ✓ |
| E0-13 | Update `CLAUDE.md` and `AGENTS.md` (consistent); feature status register. | S | ✓ |

## Sprint 1 — M0 Mbarara slice (7–14 Dec)

| ID | Story | Size | M0 |
|---|---|---|---|
| E1-01 | `apps/platform` Next.js shell: layout using design tokens, synthetic banner, role-aware navigation, `assess`/`admin` host navigation. | M | ✓ |
| E1-02 | Auth: Auth.js + Keycloak OIDC; scope reload from `core.user_scope`; demo-mode role-switcher guarded by the environment and synthetic-only assertions (D-30). | M | ✓ |
| E1-03 | Data layer: DB client (Postgres, or PGlite file for demo laptops), repository functions that take a scope context; audit helper. | M | ✓ |
| E1-04 | Website pages: About, Pillars index + 4 pages, How It Works, For Institutions, Digital Ecosystem, Support Directory (info), Resources, Contact; Knowledge Hub preview; Learning Academy preview. | L | ✓ |
| E1-05 | EOI and contact forms → platform intake API (validation, honeypot, no IP storage) → intake inbox → "convert to engagement". | M | ✓ |
| E1-06 | Engagement pipeline board and engagement detail (stage history, contacts, meetings, transition with required fields). | L | ✓ |
| E1-07 | Readiness assessment: checklist form from config, summary by pillar and area (counts only). | M | ✓ |
| E1-08 | Facility dashboard for the demo hospital from precomputed synthetic scores (four indices, n, CI, response rate, weakest items, one breakdown with suppression, readiness summary, action status). | L | ✓ |
| E1-09 | Recommendation and action registers (create, link to a finding, status changes, owner role, due date). | M | ✓ |
| E1-10 | Institutional report print view (print CSS, watermark) → browser PDF. | M | ✓ |
| E1-11 | Questionnaire preview renderer from the draft instrument JSON; stores and sends nothing; QR code. | M | ✓ |
| E1-12 | Draft instrument `0.1.0-draft` items + metadata (labelled; based on S2's proposed scales; placeholders where items are "written for NCCI" and not yet drafted by experts). | M | ✓ |
| E1-13 | Demo packaging: `npm run demo` (seed + build + start), demo tag, offline check, rehearsal script. | S | ✓ |

## Sprint 2 — Collection (Jan)

E2-01 XLSForm from the instrument + form linter (ODK_INTEGRATION §2) · E2-02 ODK Central compose (private) + proxy config · E2-03 `SubmissionSource` adapter (ODK + CSV) · E2-04 Hourly sync with allow-list, quarantine and tests · E2-05 Waves and facility windows, token links, QR posters · E2-06 Enumerator app-user management · E2-07 Facility profile form · E2-08 Governance-gate register UI and enforcement · E2-09 Quality review screen.

## Sprint 3 — Scoring (Jan)

E3-01 `packages/scoring` (method `sm-0.1`) + `METHOD.md` · E3-02 Hand-calculated fixtures (M&E sign-off) · E3-03 Aggregation policy engine (primary, secondary, complement, dimension limits, min groups) · E3-04 Property-based derivability tests · E3-05 Scoring job (worker) stamping versions · E3-06 Response-count job.

## Sprint 4 — Dashboards and reports (Feb)

E4-01 Dashboards on real pipeline outputs (synthetic) · E4-02 Programme and client-group views · E4-03 Cross-scope negative test suite · E4-04 Playwright PDF renderer + template · E4-05 Release workflow (two-person rule), watermark, hash · E4-06 De-identified export + codebook · E4-07 Report/dashboard consistency test.

## Sprint 5 — Engagement completeness (Feb)

E5-01 Stage configuration admin · E5-02 Delivery package admin · E5-03 Fee schedule versions (none active by default; explicit selection; "indicative" label) · E5-04 Onboarding checklist config · E5-05 Pipeline analytics · E5-06 Data-sharing gate UI.

## Sprint 6 — Hardening and R1 acceptance (Mar)

E6-01 Security headers/CSP, dependency, container and secret scanning · E6-02 Internal security review vs THREAT_MODEL · E6-03 WCAG 2.2 AA audit · E6-04 Low-bandwidth and offline device tests · E6-05 Staging (synthetic, if approved) with backups and a restore test · E6-06 Runbooks · E6-07 Privacy review · E6-08 UAT and R1 sign-off.

## Definition of Done

- Code reviewed; strict types; lint clean; tests added (unit; DB where schema is touched; cross-scope negative test for data routes).
- No new personal-data field unless DATA_GOVERNANCE lists it.
- Accessible and usable at 360 px.
- Docs and [FEATURE_STATUS.md](FEATURE_STATUS.md) updated.
- Synthetic data only; nothing deployed to production.
