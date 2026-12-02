# Database Schema — NCCI Platform

| | |
|---|---|
| Status | **Proposed — Draft v0.1** |
| Date | 2 December 2026 |
| Engine | PostgreSQL 16 |
| Basis | S2 §4 (eight assessment tables), extended for engagement, identity scope, audit, reports and later modules |
| Related | [Architecture](SYSTEM_ARCHITECTURE.md) §3.2 (DB roles) · [Data governance](../security/DATA_GOVERNANCE.md) |

## 1. Conventions

- Primary keys are UUID v7 (`id uuid`), except reference tables keyed by a stable text code (e.g. `pillar.code = 'P1'`).
- Every table has `created_at timestamptz not null default now()`; mutable tables add `updated_at`.
- Every row created by the seed generator has `is_synthetic boolean not null default false` set to `true`. **Production must contain no `is_synthetic = true` rows; staging must contain only those.** Checked by a startup assertion.
- Schemas: `ref`, `core`, `engagement`, `intake`, `assess`, `analytics`, `report`, `audit`. Future: `improve`, `learn`, `directory`, `kpi`.
- Money in UGX as `bigint` (whole shillings), excluding statutory taxes (S4).
- **Forbidden columns anywhere in `assess` and `analytics`**: name, phone, email, staff ID, national ID, exact date of birth, exact age, salary amount, IP address, device ID, GPS, ODK submitter. A CI test scans the migrations for these column names.

## 2. Entity overview

```mermaid
erDiagram
  CLIENT_GROUP ||--o{ FACILITY : groups
  FACILITY ||--o{ DEPARTMENT : has
  FACILITY ||--o| ENGAGEMENT : "has one current"
  ENGAGEMENT ||--o{ STAGE_EVENT : logs
  ENGAGEMENT ||--o| READINESS : has
  ENGAGEMENT ||--o{ MODULE_COMMITMENT : commits
  ENGAGEMENT ||--o| AGREEMENT : signs
  FACILITY ||--o{ FACILITY_WAVE : "opens window"
  WAVE ||--o{ FACILITY_WAVE : schedules
  INSTRUMENT_VERSION ||--o{ WAVE : "fixed per"
  INSTRUMENT_VERSION ||--o{ ITEM : defines
  FACILITY_WAVE ||--o{ SUBMISSION : receives
  SUBMISSION ||--o{ ANSWER : contains
  FACILITY_WAVE ||--o{ SCORE : produces
  FACILITY_WAVE ||--o{ REPORT : produces
  APP_USER ||--o{ USER_SCOPE : "scoped to"
```

## 3. `ref` — reference configuration

| Table | Columns | Notes |
|---|---|---|
| `ref.pillar` | `code text pk` (`P1`–`P4`), `numeral text` (I–IV), `name text`, `short_name text`, `slug text unique`, `description text`, `standard_quarter smallint`, `delivery_order smallint` | Names change via D-01 without touching codes. |
| `ref.facility_level` | `code text pk` (`NRH`,`RRH`,`GH`,`HC4`,`HC3`,`HC2`,`CLINIC`), `name`, `sort_order`, `delivery_days_per_module smallint null` | Delivery days per D-17 (3/3/2/1/1; null where not defined). |
| `ref.fee_schedule` | `id`, `level_code fk`, `modules_taken smallint (1–4)`, `fee_ugx bigint`, `valid_from date`, `valid_to date null`, `source_doc text` | Rows from S4. HC III/II missing (Q-05). Hidden from facility and oversight roles. |
| `ref.engagement_stage` | `code text pk`, `name`, `sort_order`, `is_terminal bool`, `required_fields jsonb` | Stages in PRD ENG-01. |
| `ref.cadre` | `code text pk`, `name`, `sort_order` | Banded categories used in the survey profile and facility profile. |

## 4. `core` — organisations, facilities, identity scope

| Table | Columns | Notes |
|---|---|---|
| `core.client_group` | `id`, `name`, `kind` (`ministry`,`city_authority`,`district`,`programme`,`other`), `is_synthetic` | e.g. KCCA health directorate. |
| `core.facility` | `id`, `code text unique` (short code used in references), `name`, `level_code fk`, `owner_kind` (`MoH`,`KCCA`,`district`,`PNFP`,`private`,`other`), `district`, `region`, `client_group_id fk null`, `pilot_status` (`candidate`,`confirmed`,`not_participating`), `active bool`, `is_synthetic` | One row per facility (S2). Official names verified at onboarding (S1 §13). |
| `core.department` | `id`, `facility_id fk`, `name`, `staff_count int`, `merged_into_other bool`, `active`, `is_synthetic` | Departments under 5 staff are merged into "Other" for display (D-11). |
| `core.support_contact` | `id`, `facility_id fk null` (null = national), `label`, `channel` (`phone`,`in_person`,`web`), `value`, `confirmed_by text`, `confirmed_at` | Closing-screen contacts (ASM-08); confirmed by the Pillar 1 lead. |
| `core.app_user` | `id`, `idp_subject text unique` (Keycloak `sub`), `display_name`, `work_email`, `status` (`active`,`suspended`), `is_synthetic` | No credentials here; Keycloak holds them. |
| `core.user_role` | `user_id fk`, `role_code text` | Roles in USER_ROLES_AND_PERMISSIONS. |
| `core.user_scope` | `id`, `user_id fk`, `facility_id fk null`, `client_group_id fk null`, `all_facilities bool` | Exactly one of the three is set (check constraint). |
| `core.outbox` | `id`, `event_type`, `payload jsonb`, `occurred_at`, `processed_at null` | Created in R1 for later integrations (R5); payloads hold IDs, never answers. |

## 5. `engagement` — hospital engagement workflow (commercial: restricted)

| Table | Columns | Notes |
|---|---|---|
| `engagement.engagement` | `id`, `facility_id fk`, `programme_year text` (e.g. `FY2027/28`), `current_stage fk`, `owner_user_id fk`, `next_action text`, `next_action_due date`, `closed_reason text null`, `is_synthetic` | One active engagement per facility per programme year (partial unique index). |
| `engagement.stage_event` | `id`, `engagement_id fk`, `from_stage`, `to_stage`, `occurred_on date`, `user_id fk`, `note text`, `data jsonb` | Append-only history; `data` holds stage-specific fields (e.g. SHHMU letter ref). |
| `engagement.contact` | `id`, `facility_id fk`, `role` (`executive_sponsor`,`focal_person`,`pillar_focal_P1`…`P4`,`dho`,`other`), `name`, `title`, `work_email`, `work_phone`, `is_synthetic` | Work contacts only (S3 Schedule C). These are personal data of facility officials — see DATA_GOVERNANCE. |
| `engagement.meeting` | `id`, `engagement_id fk`, `kind` (`briefing`,`readiness`,`validation`,`management_review`), `scheduled_for`, `held_on null`, `attendees_summary text`, `notes text` | |
| `engagement.readiness` | `id`, `engagement_id fk unique`, `profile jsonb`, `checklist jsonb`, `team jsonb`, `completed_at null` | Workbook sheets (S7, D-26). The JSON shapes are validated by Zod schemas in `packages/config`. |
| `engagement.cohort_plan` | `id`, `engagement_id fk`, `cohort` (`A`,`B`,`C`,`catch_up`), `time_window text`, `group_size int`, `groups_per_module int`, `adaptations text` | Schedule D. Must respect the 8-hour post-night-shift rule (recorded as a confirmation flag). |
| `engagement.module_commitment` | `id`, `engagement_id fk`, `pillar_code fk`, `quarter smallint`, `status` (`committed`,`scheduled`,`activated`,`delivered`,`cancelled`), `budget_line text`, `activation_notice_on date null` | Constraint: the earliest-quarter module must be `P1` (S3 cl. 4.2). |
| `engagement.agreement` | `id`, `engagement_id fk unique`, `reference text unique` (`NCCI/APA/[code]/[nn]`), `signed_on date`, `commencement_on date`, `modules_count smallint`, `annual_fee_ugx bigint`, `signed_file_key text`, `data_sharing_signed_on date null`, `access_matrix_agreed_on date null` | The baseline gate requires both `data_sharing_signed_on` and `access_matrix_agreed_on` (ENG-07). |
| `engagement.onboarding_task` | `id`, `engagement_id fk`, `week smallint (1–4)`, `title`, `done_on null`, `owner text` | 30-day sprint (S1 §13). |

## 6. `intake` — public website submissions

| Table | Columns | Notes |
|---|---|---|
| `intake.message` | `id`, `kind` (`contact`,`facility_interest`,`partner_interest`), `name`, `organisation`, `email`, `phone null`, `facility_level null`, `message text`, `consent_to_contact bool`, `status` (`new`,`triaged`,`closed`), `received_at`, `is_synthetic` | Retained for 12 months after closure (proposal, DATA_GOVERNANCE). No IP stored; rate-limiting uses an in-memory, salted, rotating hash. |

## 7. `assess` — instruments and raw answers (RESTRICTED)

Implements S2 §4. Readable only by `worker_*` roles.

| Table | Columns | Notes |
|---|---|---|
| `assess.instrument_version` | `id`, `instrument_kind` (`workforce_survey`,`facility_profile`,`leadership_interview`), `semver text`, `status` (`draft`,`published`,`retired`), `published_at null`, `form_definition jsonb`, `xlsform_sha256 text`, `odk_form_id text`, `odk_form_version text` | Immutable once `published` (trigger blocks updates). |
| `assess.item` | `instrument_version_id fk`, `item_code text`, `block` (`A`–`F`), `pillar_code fk null`, `scale_name text null`, `text`, `type` (`select_one`,`likert`,`integer`,`yes_no`), `options jsonb`, `min numeric`, `max numeric`, `reverse_scored bool`, `sensitive bool`, `is_scored bool` — **pk (`instrument_version_id`, `item_code`)** | Scoring metadata lives here, not in code (S2). Codes are never reused for changed wording. |
| `assess.wave` | `id`, `name`, `type` (`baseline`,`q1`,`q2`,`q3`,`q4`,`midline`,`endline`), `instrument_version_id fk`, `opens_on`, `closes_on`, `is_synthetic` | One instrument version per wave. |
| `assess.facility_wave` | `id`, `facility_id fk`, `wave_id fk`, `window_opens_on`, `window_closes_on`, `staff_in_post_snapshot int`, `status` (`scheduled`,`open`,`closed`,`scored`,`reported`), `public_link_token text` | Per-facility window (2–3 weeks). Opening requires the engagement gate. `public_link_token` identifies the facility, never a person. |
| `assess.submission` | `id uuid` (instance UUID made on the device), `facility_wave_id fk`, `instrument_version_id fk`, `department_id fk null`, `mode` (`self`,`enumerator`), `submitted_on date`, `duration_bucket text`, `consent bool`, `quality_flag text null`, `is_synthetic` | **No** name, phone, staff ID, IP, device ID, GPS or submitter. Exact timestamps are coarsened to the date to reduce timing correlation; duration is kept as a bucket for the completion-time criterion. `consent` is always true (a "No" submits nothing). |
| `assess.answer` | `submission_id fk`, `item_code text`, `value_numeric numeric null`, `value_code text null`, `is_prefer_not bool` — **pk (`submission_id`, `item_code`)** | Long format (S2). New items never change the schema. |
| `assess.facility_profile` | `id`, `facility_wave_id fk unique`, `establishment_by_cadre jsonb`, `in_post_by_cadre jsonb`, `shift_system text`, `staff_services jsonb`, `staff_facilities jsonb`, `submitted_by_user_id fk` | Institutional, not personal data. |
| `assess.sync_run` | `id`, `started_at`, `finished_at`, `fetched int`, `inserted int`, `duplicates int`, `errors jsonb` | Operational; no answer values. |

## 8. `analytics` — scores (what dashboards read)

| Table | Columns | Notes |
|---|---|---|
| `analytics.score` | `id`, `facility_wave_id fk`, `pillar_code fk null` (null = not pillar-level), `metric` (`pillar_index`,`scale_score`,`item_mean`,`std_scale`), `metric_key text` (scale or item code), `group_dim` (`all`,`department`,`cadre`,`sex`,`shift`), `group_key text`, `n int`, `value numeric null`, `ci_low numeric null`, `ci_high numeric null`, `suppressed bool`, `suppression_reason` (`primary_lt5`,`secondary`,`complement`), `computed_at`, `scoring_version text` | S2 `score`, generalised. When `suppressed = true`, `value`, `ci_*` **and** `n` are null (n is replaced by the label "fewer than 5"). Unique on (`facility_wave_id`,`metric`,`metric_key`,`group_dim`,`group_key`). |
| `analytics.response_count` | `facility_wave_id fk`, `department_id fk`, `responses int`, `staff_count int`, `as_of timestamptz` | Response tracker (DSH-05); hourly. No scores. |
| `analytics.v_facility_scores` (view) | Scoped view over `score` with RLS by `core.user_scope` | The only object `platform_app` can select for facility dashboards. |

## 9. `report` — generated reports and exports

| Table | Columns | Notes |
|---|---|---|
| `report.report` | `id`, `facility_wave_id fk`, `kind` (`baseline`,`midline`,`endline`,`quarterly`), `template_version text`, `status` (`draft`,`reviewed`,`released`,`withdrawn`), `file_key text`, `sha256 text`, `generated_at`, `reviewed_by fk null`, `released_by fk null`, `released_at null` | Facility roles see `released` only. |
| `report.export` | `id`, `kind` (`deidentified_csv`,`deidentified_xlsx`,`codebook`), `wave_id fk`, `requested_by fk`, `file_key`, `expires_at`, `created_at` | Files expire after 7 days (proposal). |

## 10. `audit` — append-only audit log

| Table | Columns | Notes |
|---|---|---|
| `audit.event` | `id bigserial`, `occurred_at`, `actor_user_id null`, `actor_kind` (`user`,`worker`,`system`), `action text` (e.g. `report.download`, `export.create`, `raw.read`, `role.grant`, `stage.change`), `object_type`, `object_id`, `facility_id null`, `detail jsonb` | INSERT-only grant for all app roles; UPDATE/DELETE revoked; a hash chain column (`prev_hash`, `hash`) makes tampering detectable. Never contains answer values. |

## 11. Later-release tables (not created in R1)

| Schema.table | Release | Purpose |
|---|---|---|
| `improve.action` (`facility_id`, `pillar_code`, `source_wave_id`, `title`, `owner_role`, `due_on`, `cost_ugx`, `status`, `verification`) | R2 | Action register (S1 §9, S3 cl. 5.3). |
| `improve.action_evidence` | R2 | Verification evidence files. |
| `learn.completion_aggregate` (`facility_id`, `pillar_code`, `period`, `full`, `partial`, `incomplete`) | R4 | Imported from Moodle; aggregate only. |
| `directory.listing`, `directory.application`, `directory.concern` | R3 | Support Directory. |
| `kpi.indicator`, `kpi.value` | R5 | Hospital KPIs using existing definitions. |

## 12. Integrity rules (summary)

| Rule | Mechanism |
|---|---|
| P1 is the first module | Check on insert/update of `module_commitment` (deferred constraint trigger). |
| Baseline gate | Trigger on `facility_wave.status → open` checks the agreement and data-sharing dates. |
| Published instruments are immutable | Trigger rejects updates to `instrument_version` and `item` when `status = 'published'`. |
| No forbidden columns | CI test over migrations + schema introspection test. |
| Suppressed values are null | Check constraint: `suppressed = true ⇒ value IS NULL AND n IS NULL`. |
| Audit is append-only | Grants + trigger blocking UPDATE/DELETE. |
| Synthetic isolation | Startup assertion per environment. |
