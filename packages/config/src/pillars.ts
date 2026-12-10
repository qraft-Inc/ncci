/**
 * The four NCCI operational pillars.
 *
 * Source of truth: docs/decisions/SOURCE_OF_TRUTH.md — SOT-01, SOT-02, SOT-07.
 * Authority: Final Master Concept Note (Dec 2026) §1, §4–§7; Phase 0 Approval D-01.
 *
 * Rules:
 * - Exactly four pillars. Do not rename, merge, renumber or add pillars.
 * - Code uses the stable codes P1–P4. Display text comes only from this file.
 * - Pillar I is the RECOMMENDED starting intervention, not an enforced rule (SOT-07).
 */

export const PILLAR_CODES = ["P1", "P2", "P3", "P4"] as const;
export type PillarCode = (typeof PILLAR_CODES)[number];

export type Pillar = {
  code: PillarCode;
  number: 1 | 2 | 3 | 4;
  numeral: "I" | "II" | "III" | "IV";
  name: string;
  slug: string;
  /** The lens each pillar looks through, e.g. "The person" (D-40). */
  lens: string;
  /** Short practical aim for the lens, e.g. "Live well" (D-40). */
  lensAim: string;
  /** Plain-language focus of the pillar (D-40). */
  focus: string;
  /** The question a health worker asks themself under this pillar (D-40). */
  guidingQuestion: string;
  /** One-line "core response" from the Final Master Concept Note §1. */
  coreResponse: string;
  /** Objective from the Final Master Concept Note. */
  objective: string;
  /** Intervention areas within the pillar (SOT-02 for Pillar II). */
  interventionAreas: readonly string[];
  /** Proposed learning pathway themes (S1 §10) — proposed, not approved course content (SOT-18). */
  proposedLearningThemes: readonly string[];
  /** Older slugs, kept only to support future redirects. */
  legacySlugs: readonly string[];
};

export const pillars: readonly Pillar[] = [
  {
    code: "P1",
    number: 1,
    numeral: "I",
    name: "Wellbeing & Mental Resilience",
    slug: "wellbeing-and-mental-resilience",
    lens: "The person",
    lensAim: "Live well",
    focus:
      "Personal wellbeing: physical, intellectual, emotional, spiritual, social, influential, community and generational dimensions.",
    guidingQuestion: "Am I well?",
    coreResponse: "Whole-person wellbeing, peer support and safe referral pathways.",
    objective:
      "Strengthen whole-person wellbeing, supportive relationships, early help-seeking and safe access to appropriate psychosocial services.",
    interventionAreas: [
      "Wellbeing literacy, and stress and burnout awareness",
      "Supportive communication and peer support",
      "Psychological first aid within competence",
      "Mapping qualified referral providers and confidential access pathways",
      "Training managers to respond supportively",
      "Reviewing workload and organisational stressors with leadership",
      "Clear escalation protocols for urgent distress and safeguarding concerns",
    ],
    proposedLearningThemes: [
      "Whole-person wellbeing",
      "Stress and resilience",
      "Peer support",
      "Safe referral",
    ],
    legacySlugs: [],
  },
  {
    code: "P2",
    number: 2,
    numeral: "II",
    name: "Decent Work & Social Protection",
    slug: "decent-work-and-social-protection",
    lens: "The workplace",
    lensAim: "Work well",
    focus: "Safe, fair and supportive working conditions, employment rights and institutional obligations.",
    guidingQuestion: "Is my work environment decent?",
    coreResponse:
      "Rights at work, social protection, social dialogue, dignity, occupational safety and sustainable work.",
    objective:
      "Promote decent, dignified and sustainable work through rights at work, social protection, safe working conditions, social dialogue and institutional accountability.",
    interventionAreas: [
      "Rights at work and employment protections",
      "Statutory social protection and access pathways",
      "Social dialogue, worker representation and grievance channels",
      "Prevention of violence, harassment and discrimination",
      "Occupational safety and hazard management",
      "Rest-cycle management, fatigue and workload",
      "Sustainable working conditions and wellness infrastructure",
      "Institutional accountability and corrective action planning",
    ],
    proposedLearningThemes: [
      "Rights at work",
      "Social protection",
      "Social dialogue",
      "Dignity",
      "Occupational safety",
      "Sustainable work",
    ],
    legacySlugs: ["protection-and-sustainable-work"],
  },
  {
    code: "P3",
    number: 3,
    numeral: "III",
    name: "Socio-Economic Wellbeing & Security",
    slug: "socio-economic-wellbeing-and-security",
    lens: "The livelihood",
    lensAim: "Live securely",
    focus: "Financial capability, household welfare and long-term economic security.",
    guidingQuestion: "Can I sustain myself and my household?",
    coreResponse: "Financial capability, welfare mechanisms and access to appropriate support.",
    objective:
      "Strengthen financial capability and practical welfare mechanisms while respecting workers' privacy and avoiding inappropriate financial advice or promises of benefits.",
    interventionAreas: [
      "Mapping existing staff welfare arrangements and emergency support mechanisms",
      "Practical financial literacy: budgeting, savings, responsible borrowing, debt management",
      "Retirement preparedness",
      "Transparent welfare arrangements through appropriate institutional structures and lawful providers",
    ],
    proposedLearningThemes: [
      "Budgeting",
      "Savings",
      "Responsible borrowing",
      "Retirement",
      "Welfare governance",
      "Voluntary financial security",
    ],
    legacySlugs: [],
  },
  {
    code: "P4",
    number: 4,
    numeral: "IV",
    name: "Professional Growth, Leadership & Innovation",
    slug: "professional-growth-leadership-and-innovation",
    lens: "The profession",
    lensAim: "Grow professionally",
    focus: "Professional relevance, productivity, leadership, digital skills and innovation.",
    guidingQuestion: "Am I growing?",
    coreResponse:
      "Leadership, professional growth, CME, mentorship, digital capability, recognition and quality improvement innovation.",
    objective:
      "Strengthen professional growth, recognition, supportive leadership and the application of learning to workplace performance.",
    interventionAreas: [
      "Mapping continuous professional development, mentorship and recognition arrangements",
      "Equipping managers to coach, communicate and recognise contributions fairly",
      "Peer learning and workplace improvement assignments",
      "Facility learning plans with protected learning time",
      "Transparent, inclusive recognition criteria",
    ],
    proposedLearningThemes: [
      "Leadership",
      "Professional growth",
      "CME",
      "Mentorship",
      "Digital capability",
      "Recognition",
      "Quality improvement innovation",
    ],
    legacySlugs: [],
  },
] as const;

/**
 * A default *suggested* sequence inherited from older programme documents (SUP-11).
 * It is a suggestion only; assessment-driven prioritisation is supported (SOT-07).
 */
export const suggestedSequence: readonly PillarCode[] = ["P1", "P4", "P2", "P3"];

export function getPillar(code: PillarCode): Pillar {
  const pillar = pillars.find((p) => p.code === code);
  if (!pillar) throw new Error(`Unknown pillar code: ${code}`);
  return pillar;
}

export function pillarLabel(code: PillarCode): string {
  const p = getPillar(code);
  return `${p.numeral}. ${p.name}`;
}
