# Database Schema — NCCI Programme Platform

| | |
|---|---|
| Status | **Implemented in Sprint 0 (v0.2, 2 December 2026)** — migrations `0001`–`0003` |
| Source of truth | The SQL files in [`packages/db/migrations/`](../../packages/db/migrations/). This document summarises them; if they disagree, the SQL wins and this document must be fixed. |
| Engine | PostgreSQL 16 in deployment; PGlite (PostgreSQL in WebAssembly) for tests and demo laptops. Avoid features newer than PG 16. |
| Related | [ADR-005](../decisions/adr/ADR-005-data-separation-and-synthetic-data.md) · [ADR-007](../decisions/adr/ADR-007-aggregation-policy.md) · [Architecture](SYSTEM_ARCHITECTURE.md) · [Data governance](../security/DATA_GOVERNANCE.md) |

## 1. Conventions

- UUID primary keys (`gen_random_uuid()`), except configuration tables keyed by stable text codes (`P1`, `PKG_3D`, `agg-0.1-provisional`).
- `is_synthetic boolean` on every table that can hold demonstration data. A trigger enforces the environment policy (§9).
- Money: `bigint` UGX, whole shillings, excluding statutory taxes. **No fee values are seeded.**
- Migrations are forward-only. The runner records each file's SHA-256 and refuses to run if an applied migration has been edited.
- Forbidden in `assess` and `analytics`: any column for names, phone, email, staff or national ID, date of birth or exact age, salary, IP address, device ID, GPS or ODK submitter. A test scans `information_schema` for these.

## 2. Schemas

| Schema | Purpose | Platform app access |
|---|---|---|
| `ref` | Versioned programme configuration (seeded from `@ncci/config`) | Read; admin writes to configurable tables |
| `core` | Environment, institutions, departments, candidate register, users and scopes, governance gates, outbox | Read/write |
| `engagement` | Institutional journey, readiness, participation approval, data sharing, package selection | Read/write (NCCI roles only, enforced by `@ncci/authz`) |
| `intake` | Public website messages | Read/write |
| `assess` | Instruments, waves, **raw submissions and answers** | **None** |
| `analytics` | Aggregated scores and response counts | Read, filtered by RLS |
| `improve` | Recommendation and action registers | Read/write, filtered by RLS |
| `report` | Reports and exports | Read/write, RLS on reports |
| `audit` | Append-only, hash-chained event log | Insert and read |

## 3. `ref` — configuration

| Table | Key columns | Notes |
|---|---|---|
| `pillar` | `code` (P1–P4), `number`, `numeral`, `name`, `slug`, `core_response`, `objective` | SOT-01. Names are unique and checked by tests. |
| `institution_type` | `code` (NRH, RRH, GH, HC4, HC3, HC2, CLINIC, OTHER), `name` | No delivery days attached (SOT-05). |
| `cadre` | `code`, `name` | Banded categories. |
| `engagement_stage` | `code`, `name`, `sort_order`, `is_terminal`, `required_fields` (jsonb), `active` | Configurable journey (SOT-08). |
| `delivery_package` | `code`, `kind` (learning_package / delivery_mode / programme_component), `duration_days`, `indicative_use`, `active`, `version` | 2-, 3-, 5-day packages, shift-based delivery and components (SOT-05). |
| `fee_schedule_version` | `id`, `label`, `status` (draft / active / retired / reference), `source_note`, `valid_from`, `valid_to` | Versioned; **no version seeded or active** (SOT-06). |
| `fee_item` | `fee_version_id`, `package_code`, `institution_type_code`, `amount_ugx` | Belongs to a version. |
| `aggregation_policy` | `id`, `status`, `definition` (jsonb), `approved_by`, `approved_on` | `agg-0.1-provisional` seeded (ADR-007). |
| `scoring_method` | `id`, `status`, `definition` (jsonb) | `sm-0.1-draft` seeded: no composite, no clinical thresholds (ADR-003). |
| `programme_policy` | `key`, `value` (jsonb) | `pillar1First = "recommend"`, `realDataCollectionEnabled = false`, `activeFeeScheduleVersion = null`. |
| `readiness_checklist_version` | `id`, `status`, `title`, `definition` | `readiness-0.1-draft` seeded. |

## 4. `core`

| Table | Key columns | Notes |
|---|---|---|
| `environment` | single row: `name` (local, ci, demo, staging, production) | Cannot be changed once institutions exist. |
| `client_group` | `name`, `kind` | e.g. a city health directorate. |
| `facility` | `code`, `name`, `institution_type_code`, `owner_kind`, `district`, `region`, `client_group_id`, `status` | The **institution registry**. |
| `department` | `facility_id`, `name`, `staff_count`, `merged_into_other` | Response-rate denominators; small departments are merged for display. |
| `candidate_institution` | `code`, `name`, `institution_type_code`, `verification`, `note` | **Institutional candidate register** (SOT-16). No foreign key to or from any statistics table, verified by a test. |
| `support_contact` | `facility_id` (null = national), `label`, `channel`, `value`, `approved_by`, `approved_on` | Shown to all respondents (SOT-09). |
| `app_user` | `idp_subject` (Keycloak `sub`), `display_name`, `work_email`, `status` | No credentials stored. |
| `user_role` | `user_id`, `role_code` | Roles from `@ncci/authz`. |
| `user_scope` | `user_id` + exactly one of `facility_id`, `client_group_id`, `all_facilities` | Check constraint. |
| `governance_gate` | `code` (G1–G10), `status`, `evidence_ref`, `recorded_by`, `confirmed_by` | Passing requires evidence and two different people. |
| `outbox` | `event_type`, `payload`, `processed_at` | For later integrations (R5). IDs only. |

## 5. `engagement`

| Table | Key columns | Notes |
|---|---|---|
| `engagement` | `facility_id`, `programme_year`, `current_stage`, `owner_user_id`, `next_action`, `next_action_due`, `closed_reason` | One per institution per programme year. |
| `stage_event` | `engagement_id`, `from_stage`, `to_stage`, `occurred_on`, `user_id`, `note`, `data` | History of the journey. |
| `contact` | `facility_id`, `role`, `name`, `title`, `work_email`, `work_phone` | Personal data of institutional officials (DATA_GOVERNANCE D4). |
| `meeting` | `engagement_id`, `kind`, `scheduled_for`, `held_on` | Orientation, findings review, quarterly review. |
| `readiness_assessment` / `readiness_response` | `checklist_version_id`; per item: `status`, `note`, `evidence_ref` | Institutional data; no weights. |
| `participation_approval` | `approval_reference`, `approved_on`, `approving_title` | The **institution's own** approval, recorded by reference. |
| `data_sharing` | `dsa_reference`, `dsa_signed_on`, `access_matrix_agreed_on` | Required before any assessment window opens. |
| `package_selection` | `package_code`, `pillar_code`, `planned_quarter`, `fee_version_id`, `indicative_fee_ugx`, `status` (proposed / confirmed_by_institution / withdrawn) | A proposal, not a commitment. A fee needs a fee version (check constraint). |
| `onboarding_task` | `week`, `title`, `done_on` | Configurable 30-day checklist. |

## 6. `intake`

`message`: `kind` (contact, expression_of_interest, partner_interest), `name`, `organisation`, `role_title`, `email`, `phone`, `institution_type`, `message`, `consent_to_contact`, `status`, `converted_engagement_id`. No IP address is stored.

## 7. `assess` — restricted

| Table | Key columns | Notes |
|---|---|---|
| `instrument_version` | `id`, `instrument_kind` (workforce_survey, facility_profile, leadership_interview), `semver`, `status`, `form_definition`, `odk_form_id` | Immutable once published (trigger). |
| `item` | (`instrument_version_id`, `item_code`), `block`, `pillar_code`, `scale_name`, `type`, `min`, `max`, `reverse_scored`, `sensitive`, `is_scored` | Scored items must have min, max, pillar and scale (check). |
| `wave` | `label`, `type` (baseline, follow_up, midline, endline, q1–q4), `instrument_version_id`, `opens_on`, `closes_on` | — |
| `facility_wave` | `facility_id`, `wave_id`, window dates, `staff_in_post_snapshot`, `status`, `public_link_token` | The window gate trigger applies when status becomes `open` (§9). |
| `submission` | `id` (device UUID), `facility_wave_id`, `department_id`, `mode`, `submitted_on` (**date only**), `duration_bucket`, `quality_flag` | No identity, device, IP, GPS or time-of-day. |
| `answer` | (`submission_id`, `item_code`), `value_numeric`, `value_code`, `is_prefer_not` | Long format. |
| `facility_profile` | establishment and in-post by cadre, shift system, services, facilities | Institutional data. |
| `sync_run` | counts only | — |

## 8. `analytics`, `improve`, `report`, `audit`

| Table | Key columns | Notes |
|---|---|---|
| `analytics.score` | `facility_wave_id`, `facility_id`, `pillar_code`, `metric`, `metric_key`, `group_dim`, `group_key`, `n`, `value`, `ci_low`, `ci_high`, `suppressed`, `suppression_reason`, `scoring_method_id`, `aggregation_policy_id` | Check: suppressed ⇒ value, CI and n are all null. RLS by scope. |
| `analytics.response_count` | `facility_wave_id`, `facility_id`, `department_id`, `responses`, `staff_count` | Tracker; no scores. RLS. |
| `analytics.facility_wave_summary` (view) | Wave label, type, window, status | Lets the platform show wave metadata without access to `assess`; filtered by scope. |
| `improve.recommendation` | `facility_id`, `source_wave_id`, `title`, `rationale`, `pillar_codes`, `finding_type`, `finding_ref`, `priority` (human-set), `status` | RLS. |
| `improve.action` | `recommendation_id`, `facility_id`, `title`, `owner_role` (never a staff ID), `due_on`, `estimated_cost_ugx`, `status`, `verification_note` | RLS. |
| `report.report` | `facility_wave_id`, `facility_id`, `kind`, `status`, `sha256`, `generated_by`, `released_by` | Check: the releaser differs from the generator. RLS. |
| `report.export` | `kind`, `wave_id`, `requested_by`, `expires_at` | — |
| `audit.event` | `actor_*`, `action`, `object_*`, `facility_id`, `detail`, `prev_hash`, `hash` | Insert-only; UPDATE, DELETE and TRUNCATE blocked; `audit.verify_chain()` finds tampering. |

## 9. Database-enforced rules

| Rule | Mechanism | Test |
|---|---|---|
| Synthetic-only outside production; no synthetic rows in production | `core.enforce_synthetic_policy()` trigger on 19 tables | ✓ |
| Published instruments and their items immutable | `assess.guard_instrument_version`, `assess.guard_item` | ✓ |
| No assessment window without data-sharing arrangements | `assess.guard_window_open` | ✓ |
| Real (non-synthetic) windows only in production, with all G1–G10 passed and policy enabled | `assess.guard_window_open` | ✓ |
| Pillar I first only when policy = `enforce` | `engagement.guard_pillar1_policy` | ✓ |
| Indicative fee requires a fee version | Check constraint | ✓ |
| Suppressed scores store no value, CI or n | Check constraint | ✓ |
| Audit append-only and tamper-evident | Triggers + hash chain | ✓ |
| Platform cannot read raw answers | No grant on `assess` | ✓ |
| Institutional scope | RLS via `core.user_can_see_facility()` | ✓ |
| Candidate register isolated | No foreign keys | ✓ |

## 10. Database roles

`ncci_platform_app`, `ncci_worker_ingest`, `ncci_worker_score`, `ncci_worker_export` are NOLOGIN group roles. Grants are as in SYSTEM_ARCHITECTURE §3.2; see `0003_roles_rls.sql`. Each deployment creates LOGIN roles as members, with secrets outside Git. The application sets `app.user_id` per transaction.

## 11. Not yet built

- Typed Drizzle access layer: Sprint 1. The SQL stays the source of truth; Drizzle types are generated from it.
- Later releases: `learn.completion_aggregate` (R3), Knowledge Hub content in the CMS's own database (R2), R4 implementation management (extends `improve`), `kpi.*` (R5).
