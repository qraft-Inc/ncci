-- NCCI programme database — 0003: database roles, grants and row-level security.
-- SYSTEM_ARCHITECTURE §3.2, ADR-005.
--
-- These are NOLOGIN group roles. Each deployment creates its own LOGIN roles
-- (with secret passwords) as members of these groups. No passwords live in Git.
--
-- The application sets the acting user per transaction:
--   select set_config('app.user_id', '<core.app_user.id>', true);

do $$
declare r text;
begin
  foreach r in array array['ncci_platform_app','ncci_worker_ingest','ncci_worker_score','ncci_worker_export'] loop
    if not exists (select 1 from pg_roles where rolname = r) then
      execute format('create role %I nologin', r);
    end if;
  end loop;
end $$;

-- Nobody gets anything by default.
revoke all on schema ref, core, engagement, intake, assess, analytics, improve, report, audit from public;

-- ---------------------------------------------------------------------------
-- Scope helper: can the acting user see this institution?
-- SECURITY DEFINER so policies work without granting wider reads.
-- ---------------------------------------------------------------------------

create or replace function core.acting_user_id() returns uuid
language sql stable as $$
  select nullif(current_setting('app.user_id', true), '')::uuid
$$;

create or replace function core.user_can_see_facility(fid uuid) returns boolean
language sql stable security definer set search_path = pg_catalog, core as $$
  select exists (
    select 1
      from core.user_scope s
      join core.app_user u on u.id = s.user_id and u.status = 'active'
      left join core.facility f on f.id = fid
     where s.user_id = core.acting_user_id()
       and (s.all_facilities
            or s.facility_id = fid
            or (s.client_group_id is not null and s.client_group_id = f.client_group_id))
  )
$$;

-- ---------------------------------------------------------------------------
-- ncci_platform_app — the Next.js application. NO access to schema assess.
-- ---------------------------------------------------------------------------

grant usage on schema ref, core, engagement, intake, analytics, improve, report, audit to ncci_platform_app;

grant select on all tables in schema ref to ncci_platform_app;
grant insert, update on ref.engagement_stage, ref.delivery_package, ref.fee_schedule_version, ref.fee_item,
  ref.programme_policy, ref.readiness_checklist_version to ncci_platform_app;

grant select on all tables in schema core to ncci_platform_app;
grant insert, update on core.client_group, core.facility, core.department, core.candidate_institution,
  core.support_contact, core.app_user, core.user_scope, core.governance_gate to ncci_platform_app;
grant insert, delete on core.user_role to ncci_platform_app;
grant delete on core.user_scope to ncci_platform_app;
grant insert on core.outbox to ncci_platform_app;

grant select, insert, update on all tables in schema engagement to ncci_platform_app;
grant delete on engagement.onboarding_task to ncci_platform_app;

grant select, insert, update on intake.message to ncci_platform_app;

grant select on analytics.score, analytics.response_count to ncci_platform_app;

grant select, insert, update on improve.recommendation, improve.action to ncci_platform_app;

grant select, insert, update on report.report, report.export to ncci_platform_app;

grant select, insert on audit.event to ncci_platform_app;

grant usage on all sequences in schema core, audit to ncci_platform_app;

-- Wave metadata the dashboards need, WITHOUT any respondent data.
-- Runs with the owner's rights, so it filters by scope itself.
create view analytics.facility_wave_summary with (security_barrier = true) as
  select fw.id as facility_wave_id, fw.facility_id, w.label as wave_label, w.type as wave_type,
         fw.window_opens_on, fw.window_closes_on, fw.status, fw.staff_in_post_snapshot, fw.is_synthetic
    from assess.facility_wave fw
    join assess.wave w on w.id = fw.wave_id
   where core.user_can_see_facility(fw.facility_id)
      or current_user <> 'ncci_platform_app';
grant select on analytics.facility_wave_summary to ncci_platform_app;

-- ---------------------------------------------------------------------------
-- Workers
-- ---------------------------------------------------------------------------

grant usage on schema ref, core, assess, audit to ncci_worker_ingest;
grant select on all tables in schema ref to ncci_worker_ingest;
grant select on core.facility, core.department, core.environment to ncci_worker_ingest;
grant select on assess.instrument_version, assess.item, assess.wave, assess.facility_wave to ncci_worker_ingest;
grant select, insert, update on assess.submission, assess.answer, assess.sync_run to ncci_worker_ingest;
grant insert on audit.event to ncci_worker_ingest;
grant usage on all sequences in schema audit to ncci_worker_ingest;

grant usage on schema ref, core, assess, analytics, audit to ncci_worker_score;
grant select on all tables in schema ref to ncci_worker_score;
grant select on core.facility, core.department, core.environment to ncci_worker_score;
grant select on all tables in schema assess to ncci_worker_score;
grant update (status) on assess.facility_wave to ncci_worker_score;
grant select, insert, update, delete on analytics.score, analytics.response_count to ncci_worker_score;
grant insert on audit.event to ncci_worker_score;
grant usage on all sequences in schema audit to ncci_worker_score;

grant usage on schema ref, core, assess, report, audit to ncci_worker_export;
grant select on all tables in schema ref to ncci_worker_export;
grant select on core.facility, core.department, core.environment to ncci_worker_export;
grant select on all tables in schema assess to ncci_worker_export;
grant select, insert, update on report.report, report.export to ncci_worker_export;
grant insert on audit.event to ncci_worker_export;
grant usage on all sequences in schema audit to ncci_worker_export;

-- ---------------------------------------------------------------------------
-- Row-level security (defence in depth; the app also checks scope)
-- ---------------------------------------------------------------------------

alter table analytics.score enable row level security;
alter table analytics.response_count enable row level security;
alter table improve.recommendation enable row level security;
alter table improve.action enable row level security;
alter table report.report enable row level security;

create policy platform_scope on analytics.score for select to ncci_platform_app
  using (core.user_can_see_facility(facility_id));
create policy platform_scope on analytics.response_count for select to ncci_platform_app
  using (core.user_can_see_facility(facility_id));
create policy platform_scope on improve.recommendation for all to ncci_platform_app
  using (core.user_can_see_facility(facility_id)) with check (core.user_can_see_facility(facility_id));
create policy platform_scope on improve.action for all to ncci_platform_app
  using (core.user_can_see_facility(facility_id)) with check (core.user_can_see_facility(facility_id));
create policy platform_scope on report.report for all to ncci_platform_app
  using (core.user_can_see_facility(facility_id)) with check (core.user_can_see_facility(facility_id));

create policy worker_all on analytics.score for all to ncci_worker_score using (true) with check (true);
create policy worker_all on analytics.response_count for all to ncci_worker_score using (true) with check (true);
create policy worker_all on report.report for all to ncci_worker_export using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Trigger functions that must read tables the acting role cannot read.
-- ---------------------------------------------------------------------------
alter function audit.chain_event() security definer set search_path = pg_catalog, audit;
alter function assess.guard_window_open() security definer set search_path = pg_catalog, core, ref, engagement, assess;
alter function engagement.guard_pillar1_policy() security definer set search_path = pg_catalog, ref, engagement;
alter function core.enforce_synthetic_policy() security definer set search_path = pg_catalog, core;
alter function assess.guard_item() security definer set search_path = pg_catalog, assess;
