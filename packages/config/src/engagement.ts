/**
 * Default institutional engagement journey and programme policy.
 * Source of truth: SOT-07, SOT-08. Authority: S0 §9; S1 §13.
 *
 * Stages are configurable: these are seed defaults for ref.engagement_stage.
 * The software never creates commercial commitments or implies institutional approval.
 */

export type EngagementStage = {
  code: string;
  name: string;
  order: number;
  terminal: boolean;
  /** Fields that must be recorded when moving INTO this stage. */
  requiredFields: readonly string[];
  description: string;
};

export const defaultEngagementStages: readonly EngagementStage[] = [
  { code: "candidate", name: "Candidate institution", order: 10, terminal: false, requiredFields: [], description: "Identified as a possible participant. Not an invitation." },
  { code: "initial_engagement", name: "Initial engagement", order: 20, terminal: false, requiredFields: ["engagement_date"], description: "First contact or invitation recorded (e.g. an SHHMU letter reference, recorded but never generated)." },
  { code: "leadership_orientation", name: "Leadership orientation", order: 30, terminal: false, requiredFields: ["meeting_date"], description: "Orientation of the institution's leadership." },
  { code: "readiness_assessment", name: "Readiness assessment", order: 40, terminal: false, requiredFields: [], description: "Institutional readiness checklist completed with the focal person." },
  { code: "participation_approval", name: "Participation approval", order: 50, terminal: false, requiredFields: ["approval_reference", "approved_on"], description: "The institution's own approval, recorded by reference. The software never approves on the institution's behalf." },
  { code: "data_sharing", name: "Data-sharing arrangements", order: 60, terminal: false, requiredFields: ["dsa_signed_on", "access_matrix_agreed_on"], description: "Data-sharing agreement and access matrix agreed. Required before any assessment window opens." },
  { code: "workforce_baseline", name: "Workforce baseline", order: 70, terminal: false, requiredFields: [], description: "Anonymous workforce baseline in progress." },
  { code: "findings_review", name: "Findings review", order: 80, terminal: false, requiredFields: ["meeting_date"], description: "Facilitated validation of aggregate findings with leadership." },
  { code: "recommendations", name: "Recommendations", order: 90, terminal: false, requiredFields: [], description: "Prioritised recommendations agreed." },
  { code: "action_plan", name: "Institutional action plan", order: 100, terminal: false, requiredFields: [], description: "Actions with owners, due dates, costs and verification." },
  { code: "implementation", name: "Intervention implementation", order: 110, terminal: false, requiredFields: [], description: "Agreed interventions being delivered." },
  { code: "continuous_learning", name: "Continuous learning", order: 120, terminal: false, requiredFields: [], description: "Learning Academy pathways in use." },
  { code: "follow_up", name: "Follow-up monitoring", order: 130, terminal: false, requiredFields: [], description: "Follow-up, midline and endline monitoring." },
  { code: "documentation", name: "Programme documentation", order: 140, terminal: false, requiredFields: [], description: "Approved evidence documented in the Knowledge Hub." },
  { code: "declined", name: "Declined", order: 900, terminal: true, requiredFields: ["reason"], description: "The institution declined. Reason recorded (S1 §13)." },
  { code: "paused", name: "Paused", order: 910, terminal: true, requiredFields: ["reason"], description: "Paused. Can be resumed." },
  { code: "withdrawn", name: "Withdrawn", order: 920, terminal: true, requiredFields: ["reason"], description: "Withdrawn after starting. Reason recorded." },
] as const;

export type Pillar1FirstPolicy = "recommend" | "enforce";

/** Programme-wide policy flags. Seed values for ref.programme_policy. */
export const defaultProgrammePolicy = {
  /** SOT-07: recommended, not enforced, unless the programme owner explicitly confirms. */
  pillar1First: "recommend" as Pillar1FirstPolicy,
  /** SOT-14: real workforce data collection is disabled until governance gates pass. */
  realDataCollectionEnabled: false,
  /** SOT-06: no fee version is active by default. */
  activeFeeScheduleVersion: null as string | null,
};

/** Default onboarding checklist (S1 §13, "30-day facility onboarding sprint"). Configurable. */
export const defaultOnboardingChecklist = [
  { week: 1, title: "Leadership orientation, focal team, staff communication and data-access plan" },
  { week: 2, title: "Workforce, institutional, patient-experience and technology baseline, plus budget mapping" },
  { week: 3, title: "Agree three to five priorities, initiate pillar sessions and establish referral pathways" },
  { week: 4, title: "Approve the facility scorecard, quarterly budget, 90-day improvement plan and monitoring calendar" },
] as const;
