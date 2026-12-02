export type PillarSummary = {
  number: 1 | 2 | 3 | 4;
  slug: string;
  name: string;
  focus: string;
  quarter: string;
  quarterOrder: number;
};

// Order here reflects the delivery sequence (Pillar 1 → 4 → 2 → 3), not pillar numbering.
export const pillarsByDeliveryOrder: PillarSummary[] = [
  {
    number: 1,
    slug: "wellbeing-and-mental-resilience",
    name: "Wellbeing & Mental Resilience",
    focus: "Psychological wellbeing, burnout prevention, peer support, confidential referral pathways.",
    quarter: "Quarter 1",
    quarterOrder: 1,
  },
  {
    number: 4,
    slug: "professional-growth-leadership-and-innovation",
    name: "Professional Growth, Leadership & Innovation",
    focus: "CME, leadership, mentorship, career growth, quality improvement and innovation.",
    quarter: "Quarter 2",
    quarterOrder: 2,
  },
  {
    number: 2,
    slug: "protection-and-sustainable-work",
    name: "Protection & Sustainable Work",
    focus: "Occupational safety, workload, fatigue and rest cycles, safeguarding, decent work.",
    quarter: "Quarter 3",
    quarterOrder: 3,
  },
  {
    number: 3,
    slug: "socio-economic-wellbeing-and-security",
    name: "Socio-Economic Wellbeing & Security",
    focus: "Financial capability, social protection, welfare mechanisms and household resilience.",
    quarter: "Quarter 4",
    quarterOrder: 4,
  },
];

export const pillarsByNumber = [...pillarsByDeliveryOrder].sort((a, b) => a.number - b.number);
