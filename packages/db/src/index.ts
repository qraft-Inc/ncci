/**
 * @ncci/db — migration runner, reference-data seed and synthetic seed.
 *
 * Works with any client that offers `exec(sql)` and `query(sql, params)`:
 * PGlite directly (tests, demo laptop), node-postgres via a thin adapter (Sprint 1).
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  candidateInstitutions,
  defaultDeliveryPackages,
  defaultEngagementStages,
  defaultProgrammePolicy,
  governanceGates,
  institutionTypes,
  pillars,
  provisionalAggregationPolicy,
  readinessChecklist,
} from "@ncci/config";
import type { SyntheticDataset } from "@ncci/synthetic-data";

export interface DbClient {
  exec(sql: string): Promise<unknown>;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

export type EnvironmentName = "local" | "ci" | "demo" | "staging" | "production";

const MIGRATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

export function listMigrations(): { id: string; sql: string; sha256: string }[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => /^\d{4}_.+\.sql$/.test(f))
    .sort()
    .map((f) => {
      const sql = readFileSync(join(MIGRATIONS_DIR, f), "utf8");
      return { id: f.replace(/\.sql$/, ""), sql, sha256: createHash("sha256").update(sql).digest("hex") };
    });
}

/** Applies pending migrations in order, each in its own transaction. Detects edited migrations. */
export async function migrate(db: DbClient): Promise<string[]> {
  await db.exec(`create table if not exists public.schema_migrations (
    id text primary key, sha256 text not null, applied_at timestamptz not null default now())`);
  const applied = new Map(
    (await db.query<{ id: string; sha256: string }>("select id, sha256 from public.schema_migrations")).rows.map((r) => [r.id, r.sha256]),
  );
  const done: string[] = [];
  for (const m of listMigrations()) {
    const prior = applied.get(m.id);
    if (prior) {
      if (prior !== m.sha256) throw new Error(`Migration ${m.id} was edited after being applied. Create a new migration instead.`);
      continue;
    }
    await db.exec("begin");
    try {
      await db.exec(m.sql);
      await db.query("insert into public.schema_migrations (id, sha256) values ($1, $2)", [m.id, m.sha256]);
      await db.exec("commit");
    } catch (err) {
      await db.exec("rollback");
      throw new Error(`Migration ${m.id} failed: ${(err as Error).message}`);
    }
    done.push(m.id);
  }
  return done;
}

/** Sets the environment once (ADR-005). */
export async function setEnvironment(db: DbClient, name: EnvironmentName): Promise<void> {
  await db.query(
    "insert into core.environment (singleton, name) values (true, $1) on conflict (singleton) do update set name = excluded.name",
    [name],
  );
}

const CADRES = [
  ["MEDICAL", "Medical officers and specialists"],
  ["NURSING_MIDWIFERY", "Nurses and midwives"],
  ["CLINICAL_OFFICER", "Clinical officers"],
  ["ALLIED_HEALTH", "Allied health professionals"],
  ["LABORATORY", "Laboratory staff"],
  ["PHARMACY", "Pharmacy staff"],
  ["ADMINISTRATION", "Administrative staff"],
  ["SUPPORT", "Support staff"],
  ["OTHER", "Other"],
] as const;

/** The draft scoring method (S2 §6) — data, not code (ADR-003). No composite, no cut-offs. */
export const draftScoringMethod = {
  id: "sm-0.1-draft",
  status: "draft",
  definition: {
    itemRescale: "100 * (x - min) / (max - min); reversed items: 100 - s",
    scaleCompleteness: 0.8,
    respondentPillarScore: "mean of the respondent's scale scores in the pillar (equal weights, per S2)",
    facilityPillarIndex: "mean of respondent pillar scores",
    confidenceInterval: "t-based 95% CI of the mean",
    preferNotToSay: "treated as missing",
    compositeIndex: null,
    clinicalThresholds: null,
    note: "Draft pending M&E review (D-04 conditions, SOT-20).",
  },
};

/** Loads reference configuration from @ncci/config. Idempotent. */
export async function seedReference(db: DbClient): Promise<void> {
  for (const p of pillars) {
    await db.query(
      `insert into ref.pillar (code, number, numeral, name, slug, core_response, objective)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (code) do update set name = excluded.name, numeral = excluded.numeral, slug = excluded.slug,
         core_response = excluded.core_response, objective = excluded.objective`,
      [p.code, p.number, p.numeral, p.name, p.slug, p.coreResponse, p.objective],
    );
  }
  for (const t of institutionTypes) {
    await db.query(
      "insert into ref.institution_type (code, name, sort_order) values ($1,$2,$3) on conflict (code) do update set name = excluded.name",
      [t.code, t.name, t.order],
    );
  }
  for (const [i, [code, name]] of CADRES.entries()) {
    await db.query("insert into ref.cadre (code, name, sort_order) values ($1,$2,$3) on conflict (code) do nothing", [code, name, i + 1]);
  }
  for (const s of defaultEngagementStages) {
    await db.query(
      `insert into ref.engagement_stage (code, name, sort_order, is_terminal, required_fields, description)
       values ($1,$2,$3,$4,$5::jsonb,$6) on conflict (code) do nothing`,
      [s.code, s.name, s.order, s.terminal, JSON.stringify(s.requiredFields), s.description],
    );
  }
  for (const p of defaultDeliveryPackages) {
    await db.query(
      `insert into ref.delivery_package (code, name, kind, duration_days, indicative_use, active)
       values ($1,$2,$3,$4,$5,$6) on conflict (code) do nothing`,
      [p.code, p.name, p.kind, p.durationDays, p.indicativeUse, p.active],
    );
  }
  await db.query(
    "insert into ref.aggregation_policy (id, status, definition) values ($1,$2,$3::jsonb) on conflict (id) do nothing",
    [provisionalAggregationPolicy.id, provisionalAggregationPolicy.status, JSON.stringify(provisionalAggregationPolicy)],
  );
  await db.query(
    "insert into ref.scoring_method (id, status, definition) values ($1,$2,$3::jsonb) on conflict (id) do nothing",
    [draftScoringMethod.id, draftScoringMethod.status, JSON.stringify(draftScoringMethod.definition)],
  );
  for (const [key, value] of Object.entries(defaultProgrammePolicy)) {
    await db.query(
      "insert into ref.programme_policy (key, value) values ($1, $2::jsonb) on conflict (key) do nothing",
      [key, JSON.stringify(value)],
    );
  }
  await db.query(
    "insert into ref.readiness_checklist_version (id, status, title, definition) values ($1,$2,$3,$4::jsonb) on conflict (id) do nothing",
    [readinessChecklist.id, readinessChecklist.status, readinessChecklist.title, JSON.stringify(readinessChecklist.items)],
  );
  for (const g of governanceGates) {
    await db.query("insert into core.governance_gate (code, name) values ($1,$2) on conflict (code) do nothing", [g.code, g.name]);
  }
  for (const c of candidateInstitutions) {
    await db.query(
      `insert into core.candidate_institution (code, name, institution_type_code, verification, note)
       values ($1,$2,$3,$4,$5) on conflict (code) do nothing`,
      [c.code, c.name, c.level, c.verification, c.note],
    );
  }
}

/** Inserts a synthetic dataset. Every row is flagged is_synthetic = true. */
export async function seedSynthetic(db: DbClient, data: SyntheticDataset): Promise<void> {
  await db.exec("begin");
  try {
    for (const g of data.clientGroups) {
      await db.query("insert into core.client_group (id, name, kind, is_synthetic) values ($1,$2,$3,true)", [g.id, g.name, g.kind]);
    }
    for (const f of data.facilities) {
      await db.query(
        `insert into core.facility (id, code, name, institution_type_code, owner_kind, district, region, client_group_id, status, is_synthetic)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)`,
        [f.id, f.code, f.name, f.institutionType, f.ownerKind, f.district, f.region, f.clientGroupId, f.status],
      );
    }
    for (const d of data.departments) {
      await db.query(
        "insert into core.department (id, facility_id, name, staff_count, merged_into_other, is_synthetic) values ($1,$2,$3,$4,$5,true)",
        [d.id, d.facilityId, d.name, d.staffCount, d.staffCount < 5],
      );
    }
    for (const u of data.users) {
      await db.query(
        "insert into core.app_user (id, idp_subject, display_name, work_email, is_synthetic) values ($1,$2,$3,$4,true)",
        [u.id, u.idpSubject, u.displayName, u.workEmail],
      );
      for (const r of u.roles) await db.query("insert into core.user_role (user_id, role_code) values ($1,$2)", [u.id, r]);
    }
    for (const s of data.scopes) {
      await db.query(
        "insert into core.user_scope (id, user_id, facility_id, client_group_id, all_facilities) values ($1,$2,$3,$4,$5)",
        [s.id, s.userId, s.facilityId, s.clientGroupId, s.allFacilities],
      );
    }
    for (const e of data.engagements) {
      await db.query(
        `insert into engagement.engagement (id, facility_id, programme_year, current_stage, owner_user_id, next_action, next_action_due, is_synthetic)
         values ($1,$2,$3,$4,$5,$6,$7,true)`,
        [e.id, e.facilityId, e.programmeYear, e.currentStage, e.ownerUserId, e.nextAction, e.nextActionDue],
      );
      for (const h of e.history) {
        await db.query(
          `insert into engagement.stage_event (id, engagement_id, from_stage, to_stage, occurred_on, user_id, note, data)
           values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)`,
          [h.id, e.id, h.from, h.to, h.on, e.ownerUserId, h.note, JSON.stringify(h.data)],
        );
      }
      if (e.participationApproval) {
        const p = e.participationApproval;
        await db.query(
          "insert into engagement.participation_approval (engagement_id, approval_reference, approved_on, approving_title, recorded_by) values ($1,$2,$3,$4,$5)",
          [e.id, p.reference, p.approvedOn, p.approvingTitle, e.ownerUserId],
        );
      }
      if (e.dataSharing) {
        const d = e.dataSharing;
        await db.query(
          "insert into engagement.data_sharing (engagement_id, dsa_reference, dsa_signed_on, access_matrix_agreed_on) values ($1,$2,$3,$4)",
          [e.id, d.reference, d.signedOn, d.matrixOn],
        );
      }
    }
    for (const r of data.readiness) {
      await db.query(
        "insert into engagement.readiness_assessment (id, engagement_id, checklist_version_id, completed_at, is_synthetic) values ($1,$2,$3,now(),true)",
        [r.id, r.engagementId, r.checklistVersionId],
      );
      for (const resp of r.responses) {
        await db.query(
          "insert into engagement.readiness_response (assessment_id, item_code, status, note) values ($1,$2,$3,$4)",
          [r.id, resp.itemCode, resp.status, resp.note],
        );
      }
    }
    for (const r of data.recommendations) {
      await db.query(
        `insert into improve.recommendation (id, facility_id, title, rationale, pillar_codes, finding_type, finding_ref, priority, status, created_by, is_synthetic)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true)`,
        [r.id, r.facilityId, r.title, r.rationale, r.pillarCodes, r.findingType, r.findingRef, r.priority, r.status, r.createdBy],
      );
    }
    for (const a of data.actions) {
      await db.query(
        `insert into improve.action (id, recommendation_id, facility_id, title, owner_role, due_on, estimated_cost_ugx, status, verification_note, is_synthetic)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)`,
        [a.id, a.recommendationId, a.facilityId, a.title, a.ownerRole, a.dueOn, a.estimatedCostUgx, a.status, a.verificationNote],
      );
    }
    for (const m of data.intake) {
      await db.query(
        `insert into intake.message (id, kind, name, organisation, role_title, email, institution_type, message, consent_to_contact, is_synthetic)
         values ($1,$2,$3,$4,$5,$6,$7,$8,true,true)`,
        [m.id, m.kind, m.name, m.organisation, m.roleTitle, m.email, m.institutionType, m.message],
      );
    }
    await db.exec("commit");
  } catch (err) {
    await db.exec("rollback");
    throw err;
  }
}

/** Fails loudly if the stored data does not match the environment's synthetic policy. */
export async function assertEnvironmentDataPolicy(db: DbClient): Promise<void> {
  const env = (await db.query<{ name: string }>("select name from core.environment")).rows[0]?.name;
  if (!env) throw new Error("core.environment is not set");
  const flagged = ["core.facility", "assess.submission", "intake.message", "improve.recommendation"];
  for (const table of flagged) {
    const wrong = env === "production" ? "is_synthetic" : "not is_synthetic";
    const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from ${table} where ${wrong}`);
    if ((rows[0]?.n ?? 0) > 0) throw new Error(`Environment ${env}: ${table} holds rows that violate the synthetic-data policy`);
  }
}
