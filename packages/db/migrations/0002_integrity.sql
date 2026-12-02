-- NCCI programme database — 0002: integrity rules enforced in the database.
-- Each rule here is also enforced in the service layer; the database is the last line.

-- ---------------------------------------------------------------------------
-- 1. Synthetic / real separation by environment (ADR-005, SOT-14)
--    local, ci, demo, staging: only synthetic rows.  production: no synthetic rows.
-- ---------------------------------------------------------------------------

create or replace function core.current_environment() returns text
language sql stable as $$ select name from core.environment where singleton $$;

create or replace function core.enforce_synthetic_policy() returns trigger
language plpgsql as $$
declare
  env text := core.current_environment();
begin
  if env is null then
    raise exception 'core.environment is not set; refusing to write % (ADR-005)', tg_table_schema || '.' || tg_table_name;
  end if;
  if env in ('local','ci','demo','staging') and not new.is_synthetic then
    raise exception 'Environment % accepts synthetic data only; non-synthetic row rejected in %.% (SOT-14)', env, tg_table_schema, tg_table_name;
  end if;
  if env = 'production' and new.is_synthetic then
    raise exception 'Production refuses synthetic rows in %.% (ADR-005)', tg_table_schema, tg_table_name;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'core.client_group','core.facility','core.department','core.support_contact','core.app_user',
    'engagement.engagement','engagement.contact','engagement.readiness_assessment','engagement.package_selection',
    'intake.message',
    'assess.wave','assess.facility_wave','assess.submission','assess.facility_profile',
    'analytics.score','analytics.response_count',
    'improve.recommendation','improve.action',
    'report.report'
  ] loop
    execute format('create trigger enforce_synthetic_policy before insert or update on %s for each row execute function core.enforce_synthetic_policy()', t);
  end loop;
end $$;

-- The environment row cannot be changed casually once data exists.
create or replace function core.guard_environment() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' or (tg_op = 'UPDATE' and new.name <> old.name) then
    if exists (select 1 from core.facility) then
      raise exception 'Cannot change core.environment after institutions exist';
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger guard_environment before update or delete on core.environment
  for each row execute function core.guard_environment();

-- ---------------------------------------------------------------------------
-- 2. Published instruments are immutable (ASM-12)
-- ---------------------------------------------------------------------------

create or replace function assess.guard_instrument_version() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' then
    if old.status <> 'draft' then raise exception 'Published instrument % cannot be deleted', old.id; end if;
    return old;
  end if;
  if old.status = 'published' then
    -- only allowed change: published -> retired
    if new.status = 'retired' and new.form_definition = old.form_definition and new.semver = old.semver then
      return new;
    end if;
    raise exception 'Published instrument % is immutable; create a new version', old.id;
  end if;
  if old.status = 'retired' then raise exception 'Retired instrument % is immutable', old.id; end if;
  return new;
end $$;
create trigger guard_instrument_version before update or delete on assess.instrument_version
  for each row execute function assess.guard_instrument_version();

create or replace function assess.guard_item() returns trigger
language plpgsql as $$
declare st text;
begin
  select status into st from assess.instrument_version
   where id = coalesce(new.instrument_version_id, old.instrument_version_id);
  if st <> 'draft' then
    raise exception 'Items of a % instrument cannot be changed', st;
  end if;
  return coalesce(new, old);
end $$;
create trigger guard_item before insert or update or delete on assess.item
  for each row execute function assess.guard_item();

-- ---------------------------------------------------------------------------
-- 3. Assessment window gate (ENG-06, SOT-14)
--    Any window: the institution must have data-sharing arrangements recorded.
--    Non-synthetic window: production + all governance gates passed + policy enabled.
-- ---------------------------------------------------------------------------

create or replace function assess.guard_window_open() returns trigger
language plpgsql as $$
declare
  pending_gates int;
  real_enabled boolean;
begin
  if new.status <> 'open' or (tg_op = 'UPDATE' and old.status = 'open') then
    return new;
  end if;

  if not exists (
    select 1 from engagement.engagement e
      join engagement.data_sharing d on d.engagement_id = e.id
     where e.facility_id = new.facility_id
  ) then
    raise exception 'Assessment window cannot open: no data-sharing arrangements recorded for this institution (ENG-06)';
  end if;

  if not new.is_synthetic then
    if core.current_environment() <> 'production' then
      raise exception 'Real assessment windows can only open in production (SOT-14)';
    end if;
    select count(*) into pending_gates from core.governance_gate where status <> 'passed';
    if pending_gates > 0 or not exists (select 1 from core.governance_gate) then
      raise exception 'Real data collection is disabled: % governance gate(s) not passed (SOT-14)', pending_gates;
    end if;
    select coalesce((value)::text::boolean, false) into real_enabled
      from ref.programme_policy where key = 'realDataCollectionEnabled';
    if not coalesce(real_enabled, false) then
      raise exception 'Real data collection is disabled by programme policy (SOT-14)';
    end if;
  end if;
  return new;
end $$;
create trigger guard_window_open before insert or update on assess.facility_wave
  for each row execute function assess.guard_window_open();

-- ---------------------------------------------------------------------------
-- 4. Pillar I policy (SOT-07): enforced only when programme policy says 'enforce'.
-- ---------------------------------------------------------------------------

create or replace function engagement.guard_pillar1_policy() returns trigger
language plpgsql as $$
declare policy text;
begin
  select value #>> '{}' into policy from ref.programme_policy where key = 'pillar1First';
  if coalesce(policy, 'recommend') <> 'enforce' or new.pillar_code is null or new.pillar_code = 'P1' then
    return new;
  end if;
  if not exists (
    select 1 from engagement.package_selection s
     where s.engagement_id = new.engagement_id and s.pillar_code = 'P1' and s.status <> 'withdrawn'
       and (new.planned_quarter is null or s.planned_quarter is null or s.planned_quarter <= new.planned_quarter)
  ) then
    raise exception 'Programme policy requires Pillar I before %', new.pillar_code;
  end if;
  return new;
end $$;
create trigger guard_pillar1_policy before insert or update on engagement.package_selection
  for each row execute function engagement.guard_pillar1_policy();

-- ---------------------------------------------------------------------------
-- 5. Audit log: append-only with a SHA-256 hash chain (PLT-03)
-- ---------------------------------------------------------------------------

create or replace function audit.event_hash(e audit.event, prev text) returns text
language sql immutable as $$
  select encode(sha256(convert_to(
    coalesce(prev,'') || '|' || e.id::text || '|' || extract(epoch from e.occurred_at)::text || '|' ||
    coalesce(e.actor_user_id::text,'') || '|' || e.actor_kind || '|' || e.action || '|' ||
    e.object_type || '|' || coalesce(e.object_id,'') || '|' || coalesce(e.facility_id::text,'') || '|' ||
    e.detail::text, 'UTF8')), 'hex')
$$;

create or replace function audit.chain_event() returns trigger
language plpgsql as $$
declare last_hash text;
begin
  perform pg_advisory_xact_lock(424242);
  select hash into last_hash from audit.event order by id desc limit 1;
  new.prev_hash := last_hash;
  new.hash := audit.event_hash(new, last_hash);
  return new;
end $$;
create trigger chain_event before insert on audit.event
  for each row execute function audit.chain_event();

create or replace function audit.block_mutation() returns trigger
language plpgsql as $$
begin
  raise exception 'audit.event is append-only';
end $$;
create trigger block_update before update or delete on audit.event
  for each row execute function audit.block_mutation();
create trigger block_truncate before truncate on audit.event
  for each statement execute function audit.block_mutation();

-- Returns the id of the first event whose hash does not verify, or null if intact.
create or replace function audit.verify_chain() returns bigint
language plpgsql stable as $$
declare
  r audit.event;
  prev text := null;
begin
  for r in select * from audit.event order by id loop
    if r.prev_hash is distinct from prev or r.hash <> audit.event_hash(r, prev) then
      return r.id;
    end if;
    prev := r.hash;
  end loop;
  return null;
end $$;
