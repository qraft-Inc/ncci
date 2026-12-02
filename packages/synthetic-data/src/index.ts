/**
 * Deterministic synthetic demonstration data for NCCI (ADR-005, DATA_GOVERNANCE §10).
 *
 * - Fictional institutions only ("Demo … A"). Never real hospital names.
 * - The same seed always produces the same dataset (including UUIDs).
 * - Every record is synthetic; consumers must set is_synthetic = true.
 * - No survey responses yet: those need the draft instrument (Sprint 1).
 */
import { readinessChecklist, type InstitutionTypeCode, type PillarCode, type ReadinessStatus } from "@ncci/config";

export const SYNTHETIC_LABEL = "Demonstration — synthetic data — illustrative results";

// ---------------------------------------------------------------------------
// Deterministic PRNG and UUIDs
// ---------------------------------------------------------------------------

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeUuid(rand: () => number): string {
  const hex = Array.from({ length: 32 }, () => Math.floor(rand() * 16).toString(16));
  hex[12] = "4";
  hex[16] = ((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16);
  const h = hex.join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SynClientGroup = { id: string; name: string; kind: "city_authority" | "district" | "ministry" | "programme" | "other" };
export type SynFacility = {
  id: string; code: string; name: string; institutionType: InstitutionTypeCode;
  ownerKind: "MoH" | "KCCA" | "district" | "PNFP" | "private" | "other";
  district: string; region: string; clientGroupId: string | null; status: "engaged" | "participating";
};
export type SynDepartment = { id: string; facilityId: string; name: string; staffCount: number };
export type SynUser = { id: string; idpSubject: string; displayName: string; workEmail: string; roles: string[] };
export type SynScope = { id: string; userId: string; facilityId: string | null; clientGroupId: string | null; allFacilities: boolean };
export type SynEngagement = {
  id: string; facilityId: string; programmeYear: string; currentStage: string; ownerUserId: string;
  nextAction: string; nextActionDue: string;
  history: { id: string; from: string | null; to: string; on: string; note: string; data: Record<string, string> }[];
  participationApproval: { reference: string; approvedOn: string; approvingTitle: string } | null;
  dataSharing: { reference: string; signedOn: string; matrixOn: string } | null;
};
export type SynReadiness = { id: string; engagementId: string; checklistVersionId: string; responses: { itemCode: string; status: ReadinessStatus; note: string }[] };
export type SynRecommendation = {
  id: string; facilityId: string; title: string; rationale: string; pillarCodes: PillarCode[];
  findingType: "pillar_index" | "item" | "readiness_item" | "other"; findingRef: string;
  priority: "high" | "medium" | "low"; status: "proposed" | "agreed" | "declined"; createdBy: string;
};
export type SynAction = {
  id: string; recommendationId: string; facilityId: string; title: string; ownerRole: string;
  dueOn: string; estimatedCostUgx: number | null; status: "not_started" | "in_progress" | "done" | "blocked" | "dropped"; verificationNote: string;
};
export type SynIntake = { id: string; kind: "contact" | "expression_of_interest"; name: string; organisation: string; roleTitle: string; email: string; institutionType: InstitutionTypeCode | null; message: string };

export type SyntheticDataset = {
  seed: number;
  clientGroups: SynClientGroup[];
  facilities: SynFacility[];
  departments: SynDepartment[];
  users: SynUser[];
  scopes: SynScope[];
  engagements: SynEngagement[];
  readiness: SynReadiness[];
  recommendations: SynRecommendation[];
  actions: SynAction[];
  intake: SynIntake[];
};

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

const FACILITY_SPECS: { code: string; name: string; type: InstitutionTypeCode; owner: SynFacility["ownerKind"]; district: string; region: string; group: boolean; size: number }[] = [
  { code: "DEMO-NRH-A", name: "Demo National Referral Hospital A", type: "NRH", owner: "MoH", district: "Demo District North", region: "Demo Central Region", group: false, size: 820 },
  { code: "DEMO-RRH-A", name: "Demo Regional Referral Hospital A", type: "RRH", owner: "MoH", district: "Demo District West", region: "Demo Western Region", group: false, size: 460 },
  { code: "DEMO-GH-A", name: "Demo General Hospital A", type: "GH", owner: "MoH", district: "Demo District East", region: "Demo Eastern Region", group: false, size: 190 },
  { code: "DEMO-HC4-A", name: "Demo Health Centre IV A", type: "HC4", owner: "KCCA", district: "Demo City", region: "Demo Central Region", group: true, size: 64 },
  { code: "DEMO-HC3-A", name: "Demo Health Centre III A", type: "HC3", owner: "KCCA", district: "Demo City", region: "Demo Central Region", group: true, size: 22 },
];

const DEPARTMENT_SHARES: { name: string; share: number }[] = [
  { name: "Medical wards", share: 0.22 },
  { name: "Surgical wards", share: 0.16 },
  { name: "Maternity", share: 0.14 },
  { name: "Paediatrics", share: 0.12 },
  { name: "Outpatients", share: 0.12 },
  { name: "Laboratory", share: 0.07 },
  { name: "Pharmacy", share: 0.04 },
  { name: "Administration", share: 0.08 },
  { name: "Support services", share: 0.05 },
];

const ROLE_USERS: { role: string; name: string; scope: "all" | "facility" | "group" }[] = [
  { role: "ncci_admin", name: "Demo Programme Admin", scope: "all" },
  { role: "ncci_analyst", name: "Demo M&E Analyst", scope: "all" },
  { role: "ncci_engagement", name: "Demo Engagement Officer", scope: "all" },
  { role: "facility_focal", name: "Demo Focal Person (RRH A)", scope: "facility" },
  { role: "facility_leader", name: "Demo Executive Director (RRH A)", scope: "facility" },
  { role: "facility_focal", name: "Demo Focal Person (GH A)", scope: "facility" },
  { role: "group_viewer", name: "Demo City Health Directorate Viewer", scope: "group" },
  { role: "oversight_viewer", name: "Demo Oversight Viewer", scope: "all" },
];

const STAGE_PATHS: Record<string, string[]> = {
  "DEMO-NRH-A": ["candidate", "initial_engagement", "leadership_orientation"],
  "DEMO-RRH-A": ["candidate", "initial_engagement", "leadership_orientation", "readiness_assessment", "participation_approval", "data_sharing", "workforce_baseline", "findings_review", "recommendations", "action_plan"],
  "DEMO-GH-A": ["candidate", "initial_engagement", "leadership_orientation", "readiness_assessment"],
  "DEMO-HC4-A": ["candidate", "initial_engagement", "leadership_orientation", "readiness_assessment", "participation_approval", "data_sharing"],
  "DEMO-HC3-A": ["candidate", "initial_engagement", "declined"],
};

function isoDate(base: Date, addDays: number): string {
  const d = new Date(base.getTime() + addDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function generateSyntheticDataset(seed = 20261202): SyntheticDataset {
  const rand = mulberry32(seed);
  const uuid = () => makeUuid(rand);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;
  const base = new Date("2026-09-01T00:00:00Z");

  const clientGroups: SynClientGroup[] = [{ id: uuid(), name: "Demo City Health Directorate", kind: "city_authority" }];
  const groupId = clientGroups[0]!.id;

  const facilities: SynFacility[] = FACILITY_SPECS.map((f) => ({
    id: uuid(), code: f.code, name: f.name, institutionType: f.type, ownerKind: f.owner,
    district: f.district, region: f.region, clientGroupId: f.group ? groupId : null,
    status: f.code === "DEMO-RRH-A" ? "participating" : "engaged",
  }));

  const departments: SynDepartment[] = [];
  for (const f of facilities) {
    const size = FACILITY_SPECS.find((s) => s.code === f.code)!.size;
    for (const d of DEPARTMENT_SHARES) {
      // Small facilities produce some departments with fewer than 5 staff (suppression tests).
      const count = Math.max(1, Math.round(size * d.share * (0.85 + rand() * 0.3)));
      departments.push({ id: uuid(), facilityId: f.id, name: d.name, staffCount: count });
    }
  }

  const byCode = (code: string) => facilities.find((f) => f.code === code)!;
  const users: SynUser[] = [];
  const scopes: SynScope[] = [];
  for (const [i, u] of ROLE_USERS.entries()) {
    const id = uuid();
    users.push({
      id, idpSubject: `demo-${u.role}-${i + 1}`, displayName: u.name,
      workEmail: `demo.user${i + 1}@example.org`, roles: [u.role],
    });
    const facilityId = u.scope === "facility" ? byCode(u.name.includes("GH A") ? "DEMO-GH-A" : "DEMO-RRH-A").id : null;
    scopes.push({
      id: uuid(), userId: id, facilityId, clientGroupId: u.scope === "group" ? groupId : null, allFacilities: u.scope === "all",
    });
  }
  const engagementOfficer = users.find((u) => u.roles.includes("ncci_engagement"))!;

  const engagements: SynEngagement[] = facilities.map((f, fi) => {
    const path = STAGE_PATHS[f.code]!;
    const history = path.map((to, i) => {
      const data: Record<string, string> = {};
      const on = isoDate(base, fi * 3 + i * 9);
      if (to === "initial_engagement") data.engagement_date = on;
      if (to === "leadership_orientation" || to === "findings_review") data.meeting_date = on;
      if (to === "declined") data.reason = "Demo: timing not suitable this financial year.";
      return { id: uuid(), from: i === 0 ? null : path[i - 1]!, to, on, note: `Synthetic stage event: ${to}`, data };
    });
    const reached = (s: string) => path.includes(s);
    return {
      id: uuid(), facilityId: f.id, programmeYear: "FY2026/27", currentStage: path[path.length - 1]!,
      ownerUserId: engagementOfficer.id,
      nextAction: reached("declined") ? "None" : "Follow up with focal person",
      nextActionDue: isoDate(base, 100 + fi * 5),
      history,
      participationApproval: reached("participation_approval")
        ? { reference: `DEMO/APPROVAL/${f.code}`, approvedOn: isoDate(base, 40 + fi), approvingTitle: "Executive Director (demo)" }
        : null,
      dataSharing: reached("data_sharing")
        ? { reference: `DEMO/DSA/${f.code}`, signedOn: isoDate(base, 48 + fi), matrixOn: isoDate(base, 48 + fi) }
        : null,
    };
  });

  const statuses: ReadinessStatus[] = ["in_place", "partial", "not_in_place", "unknown"];
  const readiness: SynReadiness[] = engagements
    .filter((e) => STAGE_PATHS[facilities.find((f) => f.id === e.facilityId)!.code]!.includes("readiness_assessment"))
    .map((e) => ({
      id: uuid(), engagementId: e.id, checklistVersionId: readinessChecklist.id,
      responses: readinessChecklist.items.map((item) => ({ itemCode: item.code, status: pick(statuses), note: "" })),
    }));

  const rrh = byCode("DEMO-RRH-A");
  const recTemplates: Omit<SynRecommendation, "id" | "facilityId" | "createdBy">[] = [
    { title: "Establish a documented confidential referral pathway", rationale: "Illustrative: readiness item RD_P1_02 not in place.", pillarCodes: ["P1"], findingType: "readiness_item", findingRef: "RD_P1_02", priority: "high", status: "agreed" },
    { title: "Review rest-room availability for night-shift staff", rationale: "Illustrative: lowest-scoring Pillar II items in the synthetic baseline.", pillarCodes: ["P2"], findingType: "pillar_index", findingRef: "P2", priority: "high", status: "agreed" },
    { title: "Publish a quarterly CME schedule", rationale: "Illustrative: readiness item RD_P4_01 partly in place.", pillarCodes: ["P4"], findingType: "readiness_item", findingRef: "RD_P4_01", priority: "medium", status: "agreed" },
    { title: "Map existing welfare arrangements and communicate them to staff", rationale: "Illustrative synthetic finding.", pillarCodes: ["P3"], findingType: "readiness_item", findingRef: "RD_P3_01", priority: "medium", status: "proposed" },
  ];
  const recommendations: SynRecommendation[] = recTemplates.map((r) => ({ ...r, id: uuid(), facilityId: rrh.id, createdBy: engagementOfficer.id }));

  const actionStatuses: SynAction["status"][] = ["not_started", "in_progress", "done", "blocked"];
  const actions: SynAction[] = recommendations
    .filter((r) => r.status === "agreed")
    .flatMap((r, i) => [
      { id: uuid(), recommendationId: r.id, facilityId: r.facilityId, title: `First step for: ${r.title}`, ownerRole: "Pillar focal person", dueOn: isoDate(base, 120 + i * 14), estimatedCostUgx: null, status: actionStatuses[i % 4]!, verificationNote: "" },
      { id: uuid(), recommendationId: r.id, facilityId: r.facilityId, title: `Review progress on: ${r.title}`, ownerRole: "Executive sponsor", dueOn: isoDate(base, 150 + i * 14), estimatedCostUgx: null, status: "not_started" as const, verificationNote: "" },
    ]);

  const intake: SynIntake[] = [
    { id: uuid(), kind: "expression_of_interest", name: "Demo Visitor One", organisation: "Demo General Hospital B", roleTitle: "Medical Superintendent (demo)", email: "visitor1@example.org", institutionType: "GH", message: "Synthetic enquiry: we would like a leadership orientation." },
    { id: uuid(), kind: "contact", name: "Demo Visitor Two", organisation: "Demo Partner Organisation", roleTitle: "Programme officer (demo)", email: "visitor2@example.org", institutionType: null, message: "Synthetic enquiry about partnership." },
  ];

  return { seed, clientGroups, facilities, departments, users, scopes, engagements, readiness, recommendations, actions, intake };
}
