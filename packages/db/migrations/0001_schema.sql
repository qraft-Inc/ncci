-- NCCI programme database — 0001: schemas and tables.
-- Source of truth for the schema; documented in docs/architecture/DATABASE_SCHEMA.md.
-- Target: PostgreSQL 16 (tests run on PGlite). Do not use features newer than PG 16.
--
-- Privacy rules (ADR-005, DATA_GOVERNANCE):
--   * No column in assess/analytics may hold names, phone numbers, emails, staff IDs,
--     exact ages or dates of birth, salaries, IP addresses, device IDs, GPS or ODK submitters.
--   * Real proposed pilot sites live ONLY in core.candidate_institution, which has no
--     relationship with any table holding scores, readiness, recommendations or actions.

create schema if not exists ref;
create schema if not exists core;
create schema if not exists engagement;
create schema if not exists intake;
create schema if not exists assess;
create schema if not exists analytics;
create schema if not exists improve;
create schema if not exists report;
create schema if not exists audit;

-- ---------------------------------------------------------------------------
-- ref — versioned programme configuration (seeded from @ncci/config)
-- ---------------------------------------------------------------------------

create table ref.pillar (
  code            text primary key check (code in ('P1','P2','P3','P4')),
  number          smallint not null unique check (number between 1 and 4),
  numeral         text not null unique,
  name            text not null unique,
  slug            text not null unique,
  core_response   text not null,
  objective       text not null
);

create table ref.institution_type (
  code        text primary key,
  name        text not null,
  sort_order  smallint not null
);

create table ref.cadre (
  code        text primary key,
  name        text not null,
  sort_order  smallint not null
);

create table ref.engagement_stage (
  code             text primary key,
  name             text not null,
  sort_order       integer not null,
  is_terminal      boolean not null default false,
  required_fields  jsonb not null default '[]'::jsonb,
  description      text not null default '',
  active           boolean not null default true
);

create table ref.delivery_package (
  code            text primary key,
  name            text not null,
  kind            text not null check (kind in ('learning_package','delivery_mode','programme_component')),
  duration_days   smallint check (duration_days is null or duration_days > 0),
  indicative_use  text not null default '',
  active          boolean not null default true,
  version         integer not null default 1,
  updated_at      timestamptz not null default now()
);

-- Fees are configurable and versioned (SOT-06). None is active by default.
create table ref.fee_schedule_version (
  id           text primary key,
  label        text not null,
  status       text not null default 'draft' check (status in ('draft','active','retired','reference')),
  source_note  text not null default '',
  valid_from   date,
  valid_to     date,
  created_at   timestamptz not null default now()
);

create table ref.fee_item (
  id                     uuid primary key default gen_random_uuid(),
  fee_version_id         text not null references ref.fee_schedule_version(id),
  package_code           text references ref.delivery_package(code),
  institution_type_code  text references ref.institution_type(code),
  description            text not null,
  amount_ugx             bigint not null check (amount_ugx >= 0)
);

-- Aggregation (disclosure-control) policies — ADR-007. Threshold provisional.
create table ref.aggregation_policy (
  id           text primary key,
  status       text not null check (status in ('provisional','approved','retired')),
  definition   jsonb not null,
  approved_by  text,
  approved_on  date,
  created_at   timestamptz not null default now()
);

-- Scoring methods — ADR-003. Method is data; code applies it.
create table ref.scoring_method (
  id           text primary key,
  status       text not null check (status in ('draft','approved','retired')),
  definition   jsonb not null,
  approved_by  text,
  approved_on  date,
  created_at   timestamptz not null default now()
);

create table ref.programme_policy (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create table ref.readiness_checklist_version (
  id          text primary key,
  status      text not null check (status in ('draft','approved','retired')),
  title       text not null,
  definition  jsonb not null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- core — environment, institutions, identity scope, governance
-- ---------------------------------------------------------------------------

-- Exactly one row: the environment this database belongs to.
create table core.environment (
  singleton  boolean primary key default true check (singleton),
  name       text not null check (name in ('local','ci','demo','staging','production')),
  set_at     timestamptz not null default now()
);

create table core.client_group (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  kind          text not null check (kind in ('ministry','city_authority','district','programme','other')),
  is_synthetic  boolean not null default false,
  created_at    timestamptz not null default now()
);

-- Institution registry (participating or engaged institutions).
create table core.facility (
  id                     uuid primary key default gen_random_uuid(),
  code                   text not null unique,
  name                   text not null,
  institution_type_code  text not null references ref.institution_type(code),
  owner_kind             text not null check (owner_kind in ('MoH','KCCA','district','PNFP','private','other')),
  district               text,
  region                 text,
  client_group_id        uuid references core.client_group(id),
  status                 text not null default 'engaged' check (status in ('engaged','participating','inactive')),
  is_synthetic           boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create table core.department (
  id                 uuid primary key default gen_random_uuid(),
  facility_id        uuid not null references core.facility(id),
  name               text not null,
  staff_count        integer not null check (staff_count >= 0),
  merged_into_other  boolean not null default false,
  active             boolean not null default true,
  is_synthetic       boolean not null default false,
  unique (facility_id, name)
);

-- Institutional candidate register (SOT-15/16). Deliberately NOT linked to core.facility
-- or to any statistics. Verification status only.
create table core.candidate_institution (
  code                   text primary key,
  name                   text not null,
  institution_type_code  text not null references ref.institution_type(code),
  verification           text not null check (verification in ('to_verify','site_to_confirm','to_identify','verified')),
  note                   text not null default '',
  updated_at             timestamptz not null default now()
);

create table core.support_contact (
  id            uuid primary key default gen_random_uuid(),
  facility_id   uuid references core.facility(id),   -- null = national
  label         text not null,
  channel       text not null check (channel in ('phone','in_person','web','other')),
  value         text not null,
  approved_by   text,
  approved_on   date,
  is_synthetic  boolean not null default false
);

create table core.app_user (
  id            uuid primary key default gen_random_uuid(),
  idp_subject   text not null unique,              -- Keycloak "sub"
  display_name  text not null,
  work_email    text not null,
  status        text not null default 'active' check (status in ('active','suspended')),
  is_synthetic  boolean not null default false,
  created_at    timestamptz not null default now()
);

create table core.user_role (
  user_id    uuid not null references core.app_user(id),
  role_code  text not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role_code)
);

create table core.user_scope (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references core.app_user(id),
  facility_id      uuid references core.facility(id),
  client_group_id  uuid references core.client_group(id),
  all_facilities   boolean not null default false,
  check (
    (case when facility_id is not null then 1 else 0 end) +
    (case when client_group_id is not null then 1 else 0 end) +
    (case when all_facilities then 1 else 0 end) = 1
  )
);

-- Governance gates before real data (DATA_GOVERNANCE §9). Two-person recording.
create table core.governance_gate (
  code          text primary key,
  name          text not null,
  status        text not null default 'pending' check (status in ('pending','passed')),
  evidence_ref  text,
  recorded_by   uuid references core.app_user(id),
  confirmed_by  uuid references core.app_user(id),
  recorded_at   timestamptz,
  check (status = 'pending' or (evidence_ref is not null and recorded_by is not null and confirmed_by is not null and recorded_by <> confirmed_by))
);

-- Outbox for later integrations (R5). Payloads hold IDs, never answers.
create table core.outbox (
  id            bigserial primary key,
  event_type    text not null,
  payload       jsonb not null,
  occurred_at   timestamptz not null default now(),
  processed_at  timestamptz
);

-- ---------------------------------------------------------------------------
-- engagement — institutional journey (commercial data: NCCI roles only)
-- ---------------------------------------------------------------------------

create table engagement.engagement (
  id               uuid primary key default gen_random_uuid(),
  facility_id      uuid not null references core.facility(id),
  programme_year   text not null,
  current_stage    text not null references ref.engagement_stage(code),
  owner_user_id    uuid references core.app_user(id),
  next_action      text,
  next_action_due  date,
  closed_reason    text,
  is_synthetic     boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (facility_id, programme_year)
);

create table engagement.stage_event (
  id             uuid primary key default gen_random_uuid(),
  engagement_id  uuid not null references engagement.engagement(id),
  from_stage     text references ref.engagement_stage(code),
  to_stage       text not null references ref.engagement_stage(code),
  occurred_on    date not null,
  user_id        uuid references core.app_user(id),
  note           text not null default '',
  data           jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now()
);

-- Work contact details of institutional officials (personal data; DATA_GOVERNANCE D4).
create table engagement.contact (
  id            uuid primary key default gen_random_uuid(),
  facility_id   uuid not null references core.facility(id),
  role          text not null,
  name          text not null,
  title         text not null default '',
  work_email    text,
  work_phone    text,
  is_synthetic  boolean not null default false
);

create table engagement.meeting (
  id                 uuid primary key default gen_random_uuid(),
  engagement_id      uuid not null references engagement.engagement(id),
  kind               text not null check (kind in ('orientation','readiness','findings_review','quarterly_review','other')),
  scheduled_for      date,
  held_on            date,
  attendees_summary  text not null default '',
  notes              text not null default ''
);

create table engagement.readiness_assessment (
  id                    uuid primary key default gen_random_uuid(),
  engagement_id         uuid not null references engagement.engagement(id),
  checklist_version_id  text not null references ref.readiness_checklist_version(id),
  completed_at          timestamptz,
  is_synthetic          boolean not null default false,
  unique (engagement_id, checklist_version_id)
);

create table engagement.readiness_response (
  assessment_id  uuid not null references engagement.readiness_assessment(id),
  item_code      text not null,
  status         text not null check (status in ('in_place','partial','not_in_place','unknown')),
  note           text not null default '',
  evidence_ref   text,
  primary key (assessment_id, item_code)
);

-- The institution's OWN approval, recorded by reference (S0 §9). Never auto-created.
create table engagement.participation_approval (
  engagement_id       uuid primary key references engagement.engagement(id),
  approval_reference  text not null,
  approved_on         date not null,
  approving_title     text not null,
  notes               text not null default '',
  recorded_by         uuid references core.app_user(id)
);

create table engagement.data_sharing (
  engagement_id            uuid primary key references engagement.engagement(id),
  dsa_reference            text not null,
  dsa_signed_on            date not null,
  access_matrix_agreed_on  date not null
);

-- Package selection is a proposal, not a commitment (SOT-06).
create table engagement.package_selection (
  id                   uuid primary key default gen_random_uuid(),
  engagement_id        uuid not null references engagement.engagement(id),
  package_code         text not null references ref.delivery_package(code),
  pillar_code          text references ref.pillar(code),
  planned_quarter      smallint check (planned_quarter between 1 and 4),
  fee_version_id       text references ref.fee_schedule_version(id),
  indicative_fee_ugx   bigint check (indicative_fee_ugx is null or indicative_fee_ugx >= 0),
  status               text not null default 'proposed' check (status in ('proposed','confirmed_by_institution','withdrawn')),
  is_synthetic         boolean not null default false,
  check (indicative_fee_ugx is null or fee_version_id is not null)
);

create table engagement.onboarding_task (
  id             uuid primary key default gen_random_uuid(),
  engagement_id  uuid not null references engagement.engagement(id),
  week           smallint not null check (week between 1 and 4),
  title          text not null,
  done_on        date,
  owner          text not null default ''
);

-- ---------------------------------------------------------------------------
-- intake — public website submissions (no IP addresses stored)
-- ---------------------------------------------------------------------------

create table intake.message (
  id                  uuid primary key default gen_random_uuid(),
  kind                text not null check (kind in ('contact','expression_of_interest','partner_interest')),
  name                text not null,
  organisation        text not null default '',
  role_title          text not null default '',
  email               text not null,
  phone               text,
  institution_type    text references ref.institution_type(code),
  message             text not null default '',
  consent_to_contact  boolean not null,
  status              text not null default 'new' check (status in ('new','triaged','converted','closed')),
  converted_engagement_id uuid references engagement.engagement(id),
  is_synthetic        boolean not null default false,
  received_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- assess — instruments and RAW answers (RESTRICTED: worker roles only)
-- ---------------------------------------------------------------------------

create table assess.instrument_version (
  id                text primary key,                -- e.g. 'baseline-0.1.0-draft'
  instrument_kind   text not null check (instrument_kind in ('workforce_survey','facility_profile','leadership_interview')),
  semver            text not null,
  status            text not null default 'draft' check (status in ('draft','published','retired')),
  published_at      timestamptz,
  form_definition   jsonb not null default '{}'::jsonb,
  xlsform_sha256    text,
  odk_form_id       text,
  odk_form_version  text
);

create table assess.item (
  instrument_version_id  text not null references assess.instrument_version(id),
  item_code              text not null check (item_code ~ '^[A-Z0-9_]+$'),
  block                  text not null,
  pillar_code            text references ref.pillar(code),
  scale_name             text,
  text                   text not null,
  type                   text not null check (type in ('select_one','likert','integer','yes_no','note')),
  options                jsonb not null default '[]'::jsonb,
  min                    numeric,
  max                    numeric,
  reverse_scored         boolean not null default false,
  sensitive              boolean not null default false,
  is_scored              boolean not null default false,
  primary key (instrument_version_id, item_code),
  check (not is_scored or (min is not null and max is not null and max > min and pillar_code is not null and scale_name is not null))
);

create table assess.wave (
  id                     uuid primary key default gen_random_uuid(),
  label                  text not null,
  type                   text not null check (type in ('baseline','follow_up','midline','endline','q1','q2','q3','q4')),
  instrument_version_id  text not null references assess.instrument_version(id),
  opens_on               date not null,
  closes_on              date not null check (closes_on >= opens_on),
  is_synthetic           boolean not null default false
);

create table assess.facility_wave (
  id                      uuid primary key default gen_random_uuid(),
  facility_id             uuid not null references core.facility(id),
  wave_id                 uuid not null references assess.wave(id),
  window_opens_on         date not null,
  window_closes_on        date not null check (window_closes_on >= window_opens_on),
  staff_in_post_snapshot  integer check (staff_in_post_snapshot is null or staff_in_post_snapshot >= 0),
  status                  text not null default 'scheduled' check (status in ('scheduled','open','closed','scored','reported')),
  public_link_token       text unique,   -- identifies facility + wave, never a person
  is_synthetic            boolean not null default false,
  unique (facility_id, wave_id)
);

create table assess.submission (
  id                     uuid primary key,   -- ODK instanceID (random UUID made on the device)
  facility_wave_id       uuid not null references assess.facility_wave(id),
  instrument_version_id  text not null references assess.instrument_version(id),
  department_id          uuid references core.department(id),
  mode                   text not null check (mode in ('self','enumerator')),
  submitted_on           date not null,      -- date only: no time-of-day
  duration_bucket        text check (duration_bucket in ('lt10','10to15','15to20','20to30','gt30')),
  quality_flag           text check (quality_flag in ('duplicate','speeder','excluded_other')),
  is_synthetic           boolean not null default false
);

create table assess.answer (
  submission_id   uuid not null references assess.submission(id) on delete cascade,
  item_code       text not null,
  value_numeric   numeric,
  value_code      text,
  is_prefer_not   boolean not null default false,
  primary key (submission_id, item_code)
);

create table assess.facility_profile (
  facility_wave_id        uuid primary key references assess.facility_wave(id),
  establishment_by_cadre  jsonb not null default '{}'::jsonb,
  in_post_by_cadre        jsonb not null default '{}'::jsonb,
  shift_system            text not null default '',
  staff_services          jsonb not null default '{}'::jsonb,
  staff_facilities        jsonb not null default '{}'::jsonb,
  is_synthetic            boolean not null default false
);

create table assess.sync_run (
  id           uuid primary key default gen_random_uuid(),
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  fetched      integer not null default 0,
  inserted     integer not null default 0,
  duplicates   integer not null default 0,
  quarantined  integer not null default 0,
  errors       jsonb not null default '[]'::jsonb
);

-- ---------------------------------------------------------------------------
-- analytics — aggregates (what dashboards read)
-- ---------------------------------------------------------------------------

create table analytics.score (
  id                     uuid primary key default gen_random_uuid(),
  facility_wave_id       uuid not null references assess.facility_wave(id),
  facility_id            uuid not null references core.facility(id),   -- denormalised for scope checks without assess access
  pillar_code            text references ref.pillar(code),
  metric                 text not null check (metric in ('pillar_index','scale_score','item_mean','std_scale')),
  metric_key             text not null default '',
  group_dim              text not null default 'all' check (group_dim in ('all','department','cadre','sex','shift','age_band')),
  group_key              text not null default 'all',
  n                      integer,
  value                  numeric,
  ci_low                 numeric,
  ci_high                numeric,
  suppressed             boolean not null default false,
  suppression_reason     text check (suppression_reason in ('primary','secondary','complement','min_groups')),
  scoring_method_id      text not null references ref.scoring_method(id),
  aggregation_policy_id  text not null references ref.aggregation_policy(id),
  is_synthetic           boolean not null default false,
  computed_at            timestamptz not null default now(),
  unique (facility_wave_id, metric, metric_key, group_dim, group_key),
  check (not suppressed or (value is null and ci_low is null and ci_high is null and n is null and suppression_reason is not null)),
  check (suppressed or (value is not null and n is not null))
);

create table analytics.response_count (
  facility_wave_id  uuid not null references assess.facility_wave(id),
  facility_id       uuid not null references core.facility(id),
  department_id     uuid not null references core.department(id),
  responses         integer not null check (responses >= 0),
  staff_count       integer not null check (staff_count >= 0),
  as_of             timestamptz not null default now(),
  is_synthetic      boolean not null default false,
  primary key (facility_wave_id, department_id)
);

-- ---------------------------------------------------------------------------
-- improve — lightweight recommendation and action registers (R1)
-- ---------------------------------------------------------------------------

create table improve.recommendation (
  id                uuid primary key default gen_random_uuid(),
  facility_id       uuid not null references core.facility(id),
  source_wave_id    uuid references assess.facility_wave(id),
  title             text not null,
  rationale         text not null default '',
  pillar_codes      text[] not null default '{}',
  finding_type      text check (finding_type in ('pillar_index','item','readiness_item','other')),
  finding_ref       text,
  priority          text not null check (priority in ('high','medium','low')),   -- set by people, never computed
  status            text not null default 'proposed' check (status in ('proposed','agreed','declined')),
  status_changed_on date,
  created_by        uuid references core.app_user(id),
  is_synthetic      boolean not null default false,
  created_at        timestamptz not null default now()
);

create table improve.action (
  id                  uuid primary key default gen_random_uuid(),
  recommendation_id   uuid not null references improve.recommendation(id),
  facility_id         uuid not null references core.facility(id),
  title               text not null,
  owner_role          text not null,          -- a role or title, never a staff ID
  due_on              date,
  estimated_cost_ugx  bigint check (estimated_cost_ugx is null or estimated_cost_ugx >= 0),
  status              text not null default 'not_started' check (status in ('not_started','in_progress','done','blocked','dropped')),
  verification_note   text not null default '',
  updated_on          date,
  is_synthetic        boolean not null default false,
  created_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- report — generated reports and exports
-- ---------------------------------------------------------------------------

create table report.report (
  id                uuid primary key default gen_random_uuid(),
  facility_wave_id  uuid not null references assess.facility_wave(id),
  facility_id       uuid not null references core.facility(id),
  kind              text not null check (kind in ('baseline','follow_up','midline','endline','quarterly')),
  template_version  text not null,
  status            text not null default 'draft' check (status in ('draft','reviewed','released','withdrawn')),
  file_key          text,
  sha256            text,
  generated_by      uuid references core.app_user(id),
  reviewed_by       uuid references core.app_user(id),
  released_by       uuid references core.app_user(id),
  generated_at      timestamptz not null default now(),
  released_at       timestamptz,
  is_synthetic      boolean not null default false,
  check (released_by is null or generated_by is null or released_by <> generated_by)
);

create table report.export (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('deidentified_csv','deidentified_xlsx','codebook')),
  wave_id       uuid not null references assess.wave(id),
  requested_by  uuid not null references core.app_user(id),
  file_key      text,
  expires_at    timestamptz not null,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- audit — append-only, hash-chained
-- ---------------------------------------------------------------------------

create table audit.event (
  id             bigserial primary key,
  occurred_at    timestamptz not null default now(),
  actor_user_id  uuid,
  actor_kind     text not null check (actor_kind in ('user','worker','system')),
  action         text not null,
  object_type    text not null,
  object_id      text,
  facility_id    uuid,
  detail         jsonb not null default '{}'::jsonb,
  prev_hash      text,
  hash           text
);
