/**
 * Institutional readiness checklist — DRAFT (D-26).
 *
 * Derived from S1 §9 (institutional readiness checklist with documentary evidence),
 * S1 §13 (conversion and onboarding) and S7 (Readiness and Budget Workbook sheets).
 * Institutional data only — no personal data. No weights or scores are applied
 * (SOT-20): the summary is counts by status.
 *
 * Final items require programme-team approval before real use.
 */
import type { PillarCode } from "./pillars.ts";

export type ReadinessStatus = "in_place" | "partial" | "not_in_place" | "unknown";

export const readinessStatuses: readonly { code: ReadinessStatus; label: string }[] = [
  { code: "in_place", label: "In place" },
  { code: "partial", label: "Partly in place" },
  { code: "not_in_place", label: "Not in place" },
  { code: "unknown", label: "Not known yet" },
];

export type ReadinessItem = {
  code: string;
  area: string;
  pillar: PillarCode | null;
  text: string;
  evidenceHint: string;
};

export const readinessChecklist = {
  id: "readiness-0.1-draft",
  status: "draft" as const,
  title: "Institutional readiness checklist (draft — for programme review)",
  items: [
    { code: "RD_LEAD_01", area: "Leadership and governance", pillar: null, text: "An executive sponsor has been named for NCCI participation.", evidenceHint: "Appointment note or minutes" },
    { code: "RD_LEAD_02", area: "Leadership and governance", pillar: null, text: "Senior management has received the leadership orientation.", evidenceHint: "Meeting record" },
    { code: "RD_TEAM_01", area: "Focal team", pillar: null, text: "A focal person and pillar focal persons are named.", evidenceHint: "Focal team list" },
    { code: "RD_TIME_01", area: "Protected time and scheduling", pillar: null, text: "Protected participation time can be scheduled through rotating cohorts without disrupting services.", evidenceHint: "Draft cohort plan" },
    { code: "RD_DATA_01", area: "Data access and confidentiality", pillar: null, text: "The institution accepts aggregate-only reporting and non-punitive use of assessment results.", evidenceHint: "Data-sharing agreement draft" },
    { code: "RD_DATA_02", area: "Data access and confidentiality", pillar: null, text: "Staff establishment and staff-in-post figures by cadre and department are available.", evidenceHint: "HR establishment summary" },
    { code: "RD_P1_01", area: "Wellbeing support", pillar: "P1", text: "A counsellor, staff clinic or other confidential support route exists.", evidenceHint: "Service description" },
    { code: "RD_P1_02", area: "Wellbeing support", pillar: "P1", text: "A referral pathway to qualified psychosocial providers is documented.", evidenceHint: "Referral procedure" },
    { code: "RD_P2_01", area: "Decent work and protection", pillar: "P2", text: "A functioning occupational safety committee or hazard reporting route exists.", evidenceHint: "Committee minutes or reporting form" },
    { code: "RD_P2_02", area: "Decent work and protection", pillar: "P2", text: "Grievance and non-retaliation procedures are documented and communicated.", evidenceHint: "Policy document" },
    { code: "RD_P2_03", area: "Decent work and protection", pillar: "P2", text: "Rest facilities and rest-cycle arrangements exist for staff on long or night shifts.", evidenceHint: "Walk-through note" },
    { code: "RD_P3_01", area: "Welfare and financial wellbeing", pillar: "P3", text: "Existing staff welfare arrangements (e.g. welfare fund, SACCO) are known and documented.", evidenceHint: "Welfare scheme description" },
    { code: "RD_P4_01", area: "Professional growth", pillar: "P4", text: "A CME or CPD schedule exists.", evidenceHint: "CME calendar" },
    { code: "RD_P4_02", area: "Professional growth", pillar: "P4", text: "Supervision or mentorship arrangements exist for junior staff.", evidenceHint: "Supervision schedule" },
    { code: "RD_TECH_01", area: "Healthcare technology and digital readiness (cross-cutting)", pillar: null, text: "Staff can access a phone or shared device and connectivity to complete an online survey.", evidenceHint: "Focal person estimate" },
    { code: "RD_LOG_01", area: "Venue and logistics", pillar: null, text: "A training room and basic audiovisual equipment are available.", evidenceHint: "Venue confirmation" },
    { code: "RD_BUD_01", area: "Budget alignment", pillar: null, text: "Existing approved budget lines that could support participation have been identified by the institution.", evidenceHint: "Budget line names (no amounts required)" },
  ] satisfies readonly ReadinessItem[],
};
