# Implementation Backlog — Release 1

| | |
|---|---|
| Status | **Draft v0.1 — not started.** No item may start until its blocking decisions are approved. |
| Date | 2 December 2026 |
| Sizing | S ≈ ≤1 day · M ≈ 2–3 days · L ≈ 4–5 days (one developer) |
| Related | [MVP scope](MVP_SCOPE.md) §4 (sprint plan) · [Acceptance criteria](ACCEPTANCE_CRITERIA.md) · [Decisions](../decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md) |

Story IDs are stable. Each story's acceptance criteria are in ACCEPTANCE_CRITERIA.md under the same epic.

## Epic overview

| Epic | Name | Sprint | Size | Blocked by |
|---|---|---|---|---|
| E0 | Repository and engineering foundation | 0 | ~2 wks | D-02, D-23 |
| E1 | Data model, identity and access | 1 | ~2 wks | D-05, D-19 |
| E2 | Public website | 2 | ~1.5 wks | D-01, D-18, D-20, D-21 |
| E3 | Facility registry and reference configuration | 1–2 | ~0.5 wk | D-25 |
| E4 | Hospital engagement workflow | 2–3 | ~2.5 wks | D-08, D-17, D-26 |
| E5 | Baseline instrument and collection | 3–4 | ~2 wks | D-03, D-09 (draft), D-12, D-13, D-28 |
| E6 | Ingestion, scoring and disclosure control | 4–5 | ~1.5 wks | D-04, D-10, D-11 |
| E7 | Institutional dashboards | 5 | ~1.5 wks | E6 |
| E8 | Reports and exports | 6 | ~2 wks | D-22 |
| E9 | Hardening, staging and handover | 7 | ~2 wks | D-07 |

## E0 — Repository and engineering foundation

| ID | Story | Size | Depends on |
|---|---|---|---|
| E0-01 | Restructure into npm workspaces: move the Astro site to `apps/web/` unchanged; add `apps/platform`, `apps/worker`, `packages/*` skeletons. | M | D-23 |
| E0-02 | Shared TypeScript, ESLint and Prettier config; strict mode. | S | E0-01 |
| E0-03 | CI pipeline: install, lint, type-check, unit tests, build web + platform; fail on high-severity `npm audit`. | M | E0-01 |
| E0-04 | Docker Compose (local): Postgres 16, Keycloak, MinIO, Mailpit, ODK Central; seeded with synthetic data only. | L | — |
| E0-05 | `packages/config`: pillars P1–P4 (names per D-01), facility levels, delivery days (D-17), engagement stages; the Astro site reads pillars from it (replacing `src/lib/pillars.ts`). | M | D-01 |
| E0-06 | ADR-001 to ADR-005 written from approved decisions. | S | Decisions |
| E0-07 | **Spike:** ODK Central API — OData paging, encrypted forms, Web Forms vs Enketo, app-user management. Write findings. | M | D-03 |

## E1 — Data model, identity and access

| ID | Story | Size | Depends on |
|---|---|---|---|
| E1-01 | Drizzle schema and SQL migrations for `ref`, `core`, `engagement`, `intake`, `assess`, `analytics`, `report`, `audit` (DATABASE_SCHEMA). | L | E0-01 |
| E1-02 | DB roles and grants (`platform_app`, `worker_*`, `migrator`); automated grants test. | M | E1-01 |
| E1-03 | RLS policies on `analytics` views keyed on `app.user_id`; tests. | M | E1-02 |
| E1-04 | Integrity triggers: P1 first, baseline gate, immutable published instruments, suppressed-is-null, append-only audit with hash chain. | M | E1-01 |
| E1-05 | Forbidden-columns CI test over migrations and the live schema. | S | E1-01 |
| E1-06 | Keycloak realm as code: roles, TOTP required for privileged roles, password policy, session lengths; no secrets in Git. | M | E0-04, D-05 |
| E1-07 | Platform OIDC sign-in/out; user provisioning on first login mapped to `core.app_user`; scope loading. | M | E1-06 |
| E1-08 | `packages/authz`: permission matrix as code (USER_ROLES_AND_PERMISSIONS §2), `can(user, action, resource)`, scope filters; exhaustive unit tests. | M | E1-01 |
| E1-09 | Audit service: helper used by every privileged action; admin audit viewer (filter, paginate). | M | E1-01 |
| E1-10 | `packages/synthetic-data`: deterministic generator (fictional facilities across all levels and a client group, departments incl. small ones, users per role, engagement records at every stage, survey responses with plausible distributions, and seeded small groups for suppression tests); `is_synthetic = true`; synthetic banner component. | L | E1-01, D-19 |
| E1-11 | Environment assertion: staging refuses non-synthetic rows; production refuses synthetic rows. | S | E1-10 |

## E2 — Public website

| ID | Story | Size | Depends on |
|---|---|---|---|
| E2-01 | Header/meta: remove "Republic of Uganda" (D-18); set the `site` domain per D-07; self-host the Lora font. | S | D-18 |
| E2-02 | About page with sections: problem, governance (proposed roles), pilot portfolio (real candidate names marked "proposed, pending confirmation"). | M | — |
| E2-03 | The Four Pillars index + four pillar pages from content collections + config. | M | E0-05 |
| E2-04 | How It Works (quarterly cycle, rotational cohorts, delivery days by level, continuous improvement cycle). | S | D-17 |
| E2-05 | For Facilities (participation pathway, what the hospital provides, confidentiality commitments, no prices). | S | — |
| E2-06 | Support Directory information page + "Apply to be listed" and "Report a concern" explainer pages, stating the directory is in preparation (D-20). | S | D-20 |
| E2-07 | Beyond Training; Resources (document list with status labels; no downloads of confidential material). | S | — |
| E2-08 | Contact + expression-of-interest forms → platform intake API (Zod validation, honeypot, rate limit without IP storage, privacy notice, plain-POST fallback). | M | E1-01 |
| E2-09 | Intake inbox in the platform for engagement officers (triage, close). | S | E2-08, E1-08 |
| E2-10 | Accessibility (axe) and Lighthouse checks in CI for all public routes; 404 page; sitemap; robots. | S | E0-03 |

## E3 — Facility registry and reference configuration

| ID | Story | Size | Depends on |
|---|---|---|---|
| E3-01 | Facility CRUD (admin), candidate creation (engagement officer), departments with staff counts, "Other" merge flag. | M | E1-08 |
| E3-02 | Client groups and facility membership. | S | E3-01 |
| E3-03 | Reference data admin (read-only in R1 UI; seeded): fee schedule (S4), levels, stages, cadres. | S | E1-01 |
| E3-04 | Support contacts per facility and national (confirmed-by fields). | S | E3-01 |

## E4 — Hospital engagement workflow

| ID | Story | Size | Depends on |
|---|---|---|---|
| E4-01 | Engagement record per facility and programme year; stage machine with allowed transitions, required fields per stage, terminal reasons. | L | E3-01 |
| E4-02 | Stage history timeline; next action and due date; overdue indicator. | M | E4-01 |
| E4-03 | Contacts (Schedule C roles) and meetings. | M | E4-01 |
| E4-04 | Readiness record forms (profile, checklist, team) with Zod schemas. | L | E4-01, D-26 |
| E4-05 | Cohort plan (A/B/C/catch-up, group sizes, adaptations, night-shift rest confirmation). | M | E4-04 |
| E4-06 | Module commitments per quarter with the P1-first rule; fee lookup by level × module count; HC III missing-fee warning. | M | E4-04, E3-03 |
| E4-07 | Generate draft Schedules A–D (HTML → PDF via the worker), watermarked "Draft — subject to legal review". | M | E4-06, E8-01 |
| E4-08 | Agreement record + signed PDF upload to private storage; data-sharing and access-matrix dates (gate). | M | E4-01 |
| E4-09 | 30-day onboarding checklist (weeks 1–4) created on "Agreement signed". | S | E4-08 |
| E4-10 | Pipeline dashboard: counts per stage, time in stage, overdue, decline reasons; NCCI engagement/admin only. | M | E4-02 |

## E5 — Baseline instrument and collection

| ID | Story | Size | Depends on |
|---|---|---|---|
| E5-01 | Draft XLSForm `0.1.0-draft`: blocks A–F, item codes, consent gate, banded profile, "Prefer not to say", range checks, closing-screen contacts (D-12); no forbidden metadata. Marked DRAFT in the form title. | L | D-09 (draft), D-12 |
| E5-02 | Item metadata sheet → import into `assess.item` (pillar, scale, min/max, reverse, sensitive, scored); validation that every scored item has metadata. | M | E5-01, E1-01 |
| E5-03 | Instrument publishing: upload to ODK Central, record versions, lock. | M | E5-02, E0-07 |
| E5-04 | Waves and per-facility windows; gate enforcement; open/close actions. | M | E4-08 |
| E5-05 | Per-facility public link and printable QR poster (PDF). | S | E5-04 |
| E5-06 | Enumerator app users per facility; ODK Collect settings (delete after send, no review of sent). | S | E5-03 |
| E5-07 | Facility profile form in the platform (focal person). | M | E5-04 |
| E5-08 | Draft consent text and support-contact screen for review by the DPO, Pillar 1 lead and M&E lead. | S | — |

## E6 — Ingestion, scoring and disclosure control

| ID | Story | Size | Depends on |
|---|---|---|---|
| E6-01 | Ingest adapter interface (`SubmissionSource`) with ODK Central and CSV implementations. | M | E0-07 |
| E6-02 | Hourly sync job: fetch, strip to allow-list, coarsen timestamps, upsert idempotently, record the sync run; test that non-allow-listed fields never persist. | L | E6-01 |
| E6-03 | Quality checks: exact duplicates, speeders (duration bucket), response rate > 100%; analyst include/exclude with reason. | M | E6-02 |
| E6-04 | `packages/scoring`: rescale + reverse, scale means with the 80% rule, pillar scores, facility index, 95% CI, WHO-5 ×4, CBI mean, item means. Hand-calculated fixtures. | L | D-04 |
| E6-05 | Suppression: primary, secondary, complement; property-based tests that hidden values cannot be derived. | M | E6-04, D-11 |
| E6-06 | Scoring job (nightly + on demand) writing `analytics.score`; scoring version stamp; recompute is deterministic. | M | E6-04, E6-05 |
| E6-07 | Response-count job (hourly) → `analytics.response_count`. | S | E6-02 |

## E7 — Institutional dashboards

| ID | Story | Size | Depends on |
|---|---|---|---|
| E7-01 | Dashboard shell, navigation by role, synthetic banner, facility switcher. | M | E1-07 |
| E7-02 | Facility dashboard: four pillar cards (index, n, CI), response rate, five weakest items, breakdown selector (one dimension), change from the previous round. | L | E6-06 |
| E7-03 | Response tracker (counts only, hourly). | S | E6-07 |
| E7-04 | Programme view: table of facilities (alphabetical), filters by level/owner/group, trend sparkline per pillar. | M | E6-06 |
| E7-05 | Client-group view (programme view scoped to the group). | S | E7-04 |
| E7-06 | Accessible chart components (each with a data table, patterns as well as colour). | M | E7-02 |
| E7-07 | Cross-scope negative tests for every dashboard route. | M | E7-02…05 |

## E8 — Reports and exports

| ID | Story | Size | Depends on |
|---|---|---|---|
| E8-01 | Worker PDF renderer (Playwright) with an internal, token-protected print route. **Built early, in Sprint 3, because E4-07 needs it.** | M | E1-07 |
| E8-02 | Baseline report template: summary, response rate and limitations, pillar indices, weakest items, suppressed breakdowns, focus areas (D-22), methodology, confidentiality. | L | E8-01, E7-02 |
| E8-03 | Watermark, SHA-256, status workflow (Draft → Reviewed → Released → Withdrawn) with the two-person rule. | M | E8-02 |
| E8-04 | Report library per facility; audited downloads; facility roles see Released only. | S | E8-03 |
| E8-05 | De-identified export (CSV + XLSX) with codebook from `assess.item`; coarsened profile bands; MFA re-prompt; 7-day expiry. | M | E6-02 |
| E8-06 | Report/dashboard consistency test (same facility-wave → identical figures). | S | E8-02 |

## E9 — Hardening, staging and handover

| ID | Story | Size | Depends on |
|---|---|---|---|
| E9-01 | Security headers, CSP; dependency and container scanning; secret scanning in CI. | M | — |
| E9-02 | Internal security review against THREAT_MODEL §5; fix findings. | L | All |
| E9-03 | Accessibility audit (WCAG 2.2 AA) of survey, dashboards and reports; fixes. | M | All |
| E9-04 | Low-bandwidth test (throttled 3G) and offline survey test on a mid-range Android device. | M | E5 |
| E9-05 | Staging environment (synthetic only), backups, restore test, uptime checks. | L | D-07 |
| E9-06 | Runbooks: add a facility; open a round; close and score; release a report; rotate keys; restore backup. | M | All |
| E9-07 | Privacy review: schema, ingest, exports, logs — no identifying field exists. | M | All |
| E9-08 | UAT with the programme team using journeys J1–J9 on synthetic data; sign-off. | M | All |

## Definition of Done (every story)

- Code reviewed; types strict; lint clean.
- Unit tests for logic; e2e test for any new user-facing flow; cross-scope negative test for any new data route.
- No new column or log field holds personal data unless DATA_GOVERNANCE lists it.
- Accessible (keyboard, labels, contrast) and usable at 360 px width.
- Docs updated (schema, roles, runbooks) where affected.
- Runs on synthetic data only; nothing deployed outside local or staging.
