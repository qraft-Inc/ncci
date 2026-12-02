import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { generateSyntheticDataset, type SyntheticDataset } from "@ncci/synthetic-data";
import { assertEnvironmentDataPolicy, migrate, seedReference, seedSynthetic, setEnvironment, type EnvironmentName } from "../src/index.ts";

async function freshDb(env: EnvironmentName, withSynthetic = true): Promise<{ db: PGlite; data: SyntheticDataset }> {
  const db = new PGlite();
  await migrate(db);
  await setEnvironment(db, env);
  await seedReference(db);
  const data = generateSyntheticDataset();
  if (withSynthetic) await seedSynthetic(db, data);
  return { db, data };
}

async function asRole<T>(db: PGlite, role: string, userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${role}`);
  if (userId) await db.query("select set_config('app.user_id', $1, false)", [userId]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('app.user_id', '', false)");
  }
}

describe("migrations", () => {
  it("apply cleanly, are idempotent and detect edited migrations", async () => {
    const db = new PGlite();
    const first = await migrate(db);
    expect(first.length).toBeGreaterThanOrEqual(3);
    expect(await migrate(db)).toEqual([]);
    await db.query("update public.schema_migrations set sha256 = 'tampered' where id = $1", [first[0]]);
    await expect(migrate(db)).rejects.toThrow(/edited after being applied/);
  });

  it("seed reference data from the source-of-truth config", async () => {
    const { db } = await freshDb("ci", false);
    const { rows } = await db.query<{ name: string }>("select name from ref.pillar order by number");
    expect(rows.map((r) => r.name)).toEqual([
      "Wellbeing & Mental Resilience",
      "Decent Work & Social Protection",
      "Socio-Economic Wellbeing & Security",
      "Professional Growth, Leadership & Innovation",
    ]);
    const pkgs = await db.query<{ code: string }>("select code from ref.delivery_package where kind = 'learning_package' order by duration_days");
    expect(pkgs.rows.map((r) => r.code)).toEqual(["PKG_2D", "PKG_3D", "PKG_5D"]);
    const fees = await db.query("select * from ref.fee_schedule_version where status = 'active'");
    expect(fees.rows).toHaveLength(0);
  });
});

describe("privacy by construction", () => {
  it("has no forbidden identifying columns in assess or analytics", async () => {
    const { db } = await freshDb("ci", false);
    const { rows } = await db.query<{ table_schema: string; table_name: string; column_name: string }>(
      `select table_schema, table_name, column_name from information_schema.columns
        where table_schema in ('assess','analytics')`,
    );
    const forbidden = /(^|_)(name|phone|email|staff_id|national_id|dob|birth|age_years|exact_age|salary|ip|ip_address|device|device_id|gps|geo|latitude|longitude|submitter|username)($|_)/;
    const allowed = new Set(["scale_name"]);
    const offenders = rows.filter((r) => forbidden.test(r.column_name) && !allowed.has(r.column_name));
    expect(offenders).toEqual([]);
  });

  it("keeps the candidate register unlinked from any statistics", async () => {
    const { db } = await freshDb("ci", false);
    const { rows } = await db.query(
      `select tc.table_schema, tc.table_name from information_schema.table_constraints tc
         join information_schema.constraint_column_usage ccu on ccu.constraint_name = tc.constraint_name
        where tc.constraint_type = 'FOREIGN KEY'
          and (ccu.table_name = 'candidate_institution'
               or (tc.table_name = 'candidate_institution' and ccu.table_name <> 'institution_type'))`,
    );
    expect(rows).toEqual([]);
    const names = await db.query<{ n: number }>("select count(*)::int as n from core.candidate_institution");
    expect(names.rows[0]!.n).toBeGreaterThanOrEqual(10);
  });

  it("does not let the platform role read raw assessment data", async () => {
    const { db } = await freshDb("ci");
    await asRole(db, "ncci_platform_app", null, async () => {
      await expect(db.query("select * from assess.answer")).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from assess.submission")).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from assess.facility_wave")).rejects.toThrow(/permission denied/);
    });
  });

  it("stores no value, CI or n for suppressed scores", async () => {
    const { db, data } = await freshDb("ci");
    const f = data.facilities.find((x) => x.code === "DEMO-HC4-A")!;
    await db.exec(`insert into assess.instrument_version (id, instrument_kind, semver) values ('t-0.0.2','workforce_survey','0.0.2')`);
    const w = await db.query<{ id: string }>(
      "insert into assess.wave (label, type, instrument_version_id, opens_on, closes_on, is_synthetic) values ('W','baseline','t-0.0.2','2027-01-01','2027-01-31',true) returning id",
    );
    const fw = await db.query<{ id: string }>(
      "insert into assess.facility_wave (facility_id, wave_id, window_opens_on, window_closes_on, is_synthetic) values ($1,$2,'2027-01-05','2027-01-20',true) returning id",
      [f.id, w.rows[0]!.id],
    );
    const insert = (suppressed: boolean, value: number | null, n: number | null) =>
      db.query(
        `insert into analytics.score (facility_wave_id, facility_id, pillar_code, metric, group_dim, group_key, n, value, suppressed, suppression_reason, scoring_method_id, aggregation_policy_id, is_synthetic)
         values ($1,$2,'P1','pillar_index','department',$3,$4,$5,$6,$7,'sm-0.1-draft','agg-0.1-provisional',true)`,
        [fw.rows[0]!.id, f.id, `g-${Math.random()}`, n, value, suppressed, suppressed ? "primary" : null],
      );
    await expect(insert(true, 55, 3)).rejects.toThrow();
    await expect(insert(true, null, 3)).rejects.toThrow();
    await expect(insert(true, null, null)).resolves.toBeTruthy();
    await expect(insert(false, null, null)).rejects.toThrow();
  });
});

describe("environment separation (ADR-005, SOT-14)", () => {
  it("rejects non-synthetic rows outside production", async () => {
    const { db } = await freshDb("demo", false);
    await expect(
      db.query("insert into core.facility (code, name, institution_type_code, owner_kind) values ('REAL-1','Real Hospital','GH','MoH')"),
    ).rejects.toThrow(/synthetic data only/);
  });

  it("rejects synthetic rows in production", async () => {
    const { db } = await freshDb("production", false);
    await expect(
      db.query("insert into core.facility (code, name, institution_type_code, owner_kind, is_synthetic) values ('D-1','Demo','GH','MoH',true)"),
    ).rejects.toThrow(/Production refuses synthetic/);
  });

  it("passes the environment data-policy assertion after a synthetic seed", async () => {
    const { db } = await freshDb("demo");
    await expect(assertEnvironmentDataPolicy(db)).resolves.toBeUndefined();
  });
});

describe("assessment window gate", () => {
  async function setupWave(db: PGlite) {
    await db.exec(`insert into assess.instrument_version (id, instrument_kind, semver) values ('g-0.0.1','workforce_survey','0.0.1')`);
    const w = await db.query<{ id: string }>(
      "insert into assess.wave (label, type, instrument_version_id, opens_on, closes_on, is_synthetic) values ('Baseline','baseline','g-0.0.1','2027-01-01','2027-03-31',true) returning id",
    );
    return w.rows[0]!.id;
  }

  it("refuses to open a window without data-sharing arrangements", async () => {
    const { db, data } = await freshDb("ci");
    const waveId = await setupWave(db);
    const nrh = data.facilities.find((f) => f.code === "DEMO-NRH-A")!; // no data sharing in synthetic data
    await expect(
      db.query(
        "insert into assess.facility_wave (facility_id, wave_id, window_opens_on, window_closes_on, status, is_synthetic) values ($1,$2,'2027-01-05','2027-01-20','open',true)",
        [nrh.id, waveId],
      ),
    ).rejects.toThrow(/no data-sharing arrangements/);
  });

  it("opens a synthetic window when data sharing is recorded", async () => {
    const { db, data } = await freshDb("ci");
    const waveId = await setupWave(db);
    const rrh = data.facilities.find((f) => f.code === "DEMO-RRH-A")!;
    await expect(
      db.query(
        "insert into assess.facility_wave (facility_id, wave_id, window_opens_on, window_closes_on, status, is_synthetic) values ($1,$2,'2027-01-05','2027-01-20','open',true)",
        [rrh.id, waveId],
      ),
    ).resolves.toBeTruthy();
  });

  it("keeps real data collection disabled in production until every gate passes", async () => {
    const db = new PGlite();
    await migrate(db);
    await setEnvironment(db, "production");
    await seedReference(db);
    await db.exec(`
      insert into core.facility (id, code, name, institution_type_code, owner_kind) values ('00000000-0000-4000-8000-000000000001','P-1','Prod Test','GH','MoH');
      insert into engagement.engagement (id, facility_id, programme_year, current_stage) values ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000001','FY','data_sharing');
      insert into engagement.data_sharing values ('00000000-0000-4000-8000-000000000002','DSA','2027-01-01','2027-01-01');
      insert into assess.instrument_version (id, instrument_kind, semver) values ('p-1','workforce_survey','1.0.0');
      insert into assess.wave (id, label, type, instrument_version_id, opens_on, closes_on) values ('00000000-0000-4000-8000-000000000003','B','baseline','p-1','2027-01-01','2027-03-01');
    `);
    await expect(
      db.query(
        "insert into assess.facility_wave (facility_id, wave_id, window_opens_on, window_closes_on, status) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000003','2027-01-02','2027-01-20','open')",
      ),
    ).rejects.toThrow(/governance gate/);
  });
});

describe("instrument immutability", () => {
  it("blocks edits to published instruments and their items", async () => {
    const { db } = await freshDb("ci", false);
    await db.exec(`insert into assess.instrument_version (id, instrument_kind, semver) values ('im-1','workforce_survey','1.0.0');
      insert into assess.item (instrument_version_id, item_code, block, text, type) values ('im-1','CONS_01','A','Consent','yes_no');
      update assess.instrument_version set status = 'published', published_at = now() where id = 'im-1';`);
    await expect(db.query("update assess.instrument_version set semver = '1.0.1' where id = 'im-1'")).rejects.toThrow(/immutable/);
    await expect(db.query("update assess.item set text = 'Changed' where instrument_version_id = 'im-1'")).rejects.toThrow(/cannot be changed/);
    await expect(db.query("update assess.instrument_version set status = 'retired' where id = 'im-1'")).resolves.toBeTruthy();
  });
});

describe("Pillar I policy (SOT-07)", () => {
  it("recommends by default and enforces only when configured", async () => {
    const { db, data } = await freshDb("ci");
    const e = data.engagements.find((x) => x.dataSharing)!;
    const addP4 = () =>
      db.query(
        "insert into engagement.package_selection (engagement_id, package_code, pillar_code, planned_quarter, is_synthetic) values ($1,'PKG_3D','P4',1,true)",
        [e.id],
      );
    await expect(addP4()).resolves.toBeTruthy();
    await db.query("update ref.programme_policy set value = '\"enforce\"'::jsonb where key = 'pillar1First'");
    await expect(addP4()).rejects.toThrow(/requires Pillar I/);
  });

  it("never stores an indicative fee without a fee version", async () => {
    const { db, data } = await freshDb("ci");
    const e = data.engagements[0]!;
    await expect(
      db.query(
        "insert into engagement.package_selection (engagement_id, package_code, indicative_fee_ugx, is_synthetic) values ($1,'PKG_2D',1000,true)",
        [e.id],
      ),
    ).rejects.toThrow();
  });
});

describe("row-level security for institutional scope", () => {
  it("shows a focal person only their own institution's recommendations", async () => {
    const { db, data } = await freshDb("ci");
    const focal = data.users.find((u) => u.displayName.includes("GH A"))!;
    const visible = await asRole(db, "ncci_platform_app", focal.id, () =>
      db.query<{ facility_id: string }>("select facility_id from improve.recommendation"),
    );
    expect(visible.rows).toHaveLength(0); // synthetic recommendations belong to RRH A only

    const rrhFocal = data.users.find((u) => u.displayName === "Demo Focal Person (RRH A)")!;
    const rrhVisible = await asRole(db, "ncci_platform_app", rrhFocal.id, () =>
      db.query<{ facility_id: string }>("select facility_id from improve.recommendation"),
    );
    expect(rrhVisible.rows.length).toBe(data.recommendations.length);
  });

  it("shows nothing when no acting user is set", async () => {
    const { db } = await freshDb("ci");
    const rows = await asRole(db, "ncci_platform_app", null, () => db.query("select * from improve.action"));
    expect(rows.rows).toHaveLength(0);
  });

  it("prevents writing actions for another institution", async () => {
    const { db, data } = await freshDb("ci");
    const ghFocal = data.users.find((u) => u.displayName.includes("GH A"))!;
    const rec = data.recommendations[0]!;
    await expect(
      asRole(db, "ncci_platform_app", ghFocal.id, () =>
        db.query(
          "insert into improve.action (recommendation_id, facility_id, title, owner_role, is_synthetic) values ($1,$2,'x','y',true)",
          [rec.id, rec.facilityId],
        ),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("lets a client-group viewer see all institutions in the group only", async () => {
    const { db, data } = await freshDb("ci");
    const viewer = data.users.find((u) => u.roles.includes("group_viewer"))!;
    const groupFacilities = data.facilities.filter((f) => f.clientGroupId).map((f) => f.id);
    const result = await asRole(db, "ncci_platform_app", viewer.id, () =>
      db.query<{ ok: boolean; fid: string }>(
        "select f.id as fid, core.user_can_see_facility(f.id) as ok from core.facility f",
      ),
    );
    for (const r of result.rows) expect(r.ok).toBe(groupFacilities.includes(r.fid));
  });
});

describe("audit log", () => {
  it("is append-only and hash-chained, and detects tampering", async () => {
    const { db } = await freshDb("ci", false);
    await asRole(db, "ncci_platform_app", null, async () => {
      for (let i = 0; i < 3; i++) {
        await db.query("insert into audit.event (actor_kind, action, object_type, object_id) values ('system','test.event','test',$1)", [String(i)]);
      }
      await expect(db.query("update audit.event set action = 'x'")).rejects.toThrow(/permission denied|append-only/);
      await expect(db.query("delete from audit.event")).rejects.toThrow(/permission denied|append-only/);
    });
    expect((await db.query<{ v: number | null }>("select audit.verify_chain() as v")).rows[0]!.v).toBeNull();
    await expect(db.query("update audit.event set action = 'x' where id = 2")).rejects.toThrow(/append-only/);
    // A superuser bypassing the trigger is still detected by the chain.
    await db.exec("alter table audit.event disable trigger block_update; update audit.event set action = 'tampered' where id = 2; alter table audit.event enable trigger block_update;");
    expect(Number((await db.query<{ v: number | null }>("select audit.verify_chain() as v")).rows[0]!.v)).toBe(2);
  });
});
