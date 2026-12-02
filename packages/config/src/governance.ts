/**
 * Aggregation policy, governance gates, branding and the institutional candidate register.
 * Source of truth: SOT-10, SOT-13, SOT-14, SOT-15, SOT-16. ADR-005, ADR-007.
 */

// ---------------------------------------------------------------------------
// Aggregation (disclosure-control) policy — ADR-007. The threshold is PROVISIONAL.
// ---------------------------------------------------------------------------

export type AggregationPolicy = {
  id: string;
  status: "provisional" | "approved" | "retired";
  minCellSize: number;
  secondarySuppression: { minHiddenCells: number; minHiddenTotal: number };
  maxBreakdownDimensions: number;
  allowedDimensions: readonly ("department" | "cadre" | "sex" | "shift" | "age_band")[];
  minGroupsForBreakdown: number;
  roundCountsTo: number | null;
  allowFreeText: boolean;
  queryBudgetPerUserPerWave: number;
  showNForSuppressed: boolean;
  note: string;
};

export const provisionalAggregationPolicy: AggregationPolicy = {
  id: "agg-0.1-provisional",
  status: "provisional",
  minCellSize: 5,
  secondarySuppression: { minHiddenCells: 2, minHiddenTotal: 5 },
  maxBreakdownDimensions: 1,
  allowedDimensions: ["department", "cadre"],
  minGroupsForBreakdown: 3,
  roundCountsTo: null,
  allowFreeText: false,
  queryBudgetPerUserPerWave: 50,
  showNForSuppressed: false,
  note: "Provisional. Final values to be approved through the data governance and assessment methodology review (D-11b).",
};

// ---------------------------------------------------------------------------
// Governance gates before any real data (DATA_GOVERNANCE §9). All must pass.
// ---------------------------------------------------------------------------

export const governanceGates = [
  { code: "G1", name: "Data protection impact assessment approved" },
  { code: "G2", name: "PDPO registration of controller and processors" },
  { code: "G3", name: "Hosting jurisdiction decided; transfer legal opinion where applicable" },
  { code: "G4", name: "Data-sharing agreement signed with each institution or client" },
  { code: "G5", name: "Research ethics / UNCST decision recorded" },
  { code: "G6", name: "Assessment instrument and methodology approved; scale licences confirmed" },
  { code: "G7", name: "Consent text and support information approved" },
  { code: "G8", name: "Security testing and privacy review passed" },
  { code: "G9", name: "Backup restore and incident response tested" },
  { code: "G10", name: "Retention schedule approved" },
] as const;

// ---------------------------------------------------------------------------
// Branding — SOT-10. Partner branding is OFF until written authorisation is recorded.
// ---------------------------------------------------------------------------

export type PartnerGroup = "institutional" | "consortium";

export type PartnerBranding = {
  code: string;
  name: string;
  /** Must be true AND have an authorisation reference and date to render. */
  activated: boolean;
  authorisationReference: string | null;
  authorisedOn: string | null;
  /** Legacy public path; the website looks up logos in apps/web/src/assets/partners/<code>.* */
  logoPath: string | null;
  /** Home-page grouping ("Prepared in consultation with", D-38) */
  group?: PartnerGroup;
  /** Proposed role, worded as in the Master Concept Note §12 */
  role?: string;
  /** Code of the consortium this organisation belongs to */
  memberOf?: string;
};

export const branding = {
  programmeName: "National Care for Caretakers Initiative",
  shortName: "NCCI",
  tagline: "Caring for the people who care for Uganda.",
  motto: "Monitor. Strengthen. Document.",
  status: "Proposed five-year programme",
  /** Never present NCCI as a government department or imply endorsement. */
  /**
   * Partners for the home-page section and footer (D-34, D-38). To show one: record
   * the written authorisation in docs/decisions (D-34), then set activated: true,
   * authorisationReference and authorisedOn here. Logos: apps/web/src/assets/partners/.
   */
  partners: [
    {
      code: "SHHMU",
      name: "State House Health Monitoring Unit",
      activated: false,
      authorisationReference: null,
      authorisedOn: null,
      logoPath: null,
      group: "institutional",
      role: "Strategic monitoring alignment, review of approved aggregate findings and follow-up on agreed institutional actions within mandate.",
    },
    {
      code: "MOH",
      name: "Ministry of Health",
      activated: false,
      authorisationReference: null,
      authorisedOn: null,
      logoPath: null,
      group: "institutional",
      role: "Policy and technical stewardship, standards and coordination with existing health systems.",
    },
    {
      code: "CEC",
      name: "Care Economy Consortium",
      activated: false,
      authorisationReference: null,
      authorisedOn: null,
      logoPath: null,
      group: "consortium",
      role: "Proposed programme coordination, partnerships and sustainability, subject to legal and institutional arrangements.",
    },
    {
      code: "QRAFT",
      name: "Qraft Academy",
      activated: false,
      authorisationReference: null,
      authorisedOn: null,
      logoPath: null,
      group: "consortium",
      memberOf: "CEC",
    },
    {
      code: "TNU",
      name: "Teach Nations Uganda",
      activated: false,
      authorisationReference: null,
      authorisedOn: null,
      logoPath: null,
      group: "consortium",
      memberOf: "CEC",
    },
    {
      code: "AFHIRI",
      name: "African Health Informatics Research Institute (AfHIRI)",
      activated: false,
      authorisationReference: null,
      authorisedOn: null,
      logoPath: null,
      group: "consortium",
      memberOf: "CEC",
    },
  ] as PartnerBranding[],
} as const;

/** Returns only partners whose branding may be shown (activated AND authorised). */
export function activePartnerBranding(partners: readonly PartnerBranding[] = branding.partners): PartnerBranding[] {
  return partners.filter((p) => p.activated && !!p.authorisationReference && !!p.authorisedOn);
}

// ---------------------------------------------------------------------------
// Institutional candidate register — SOT-15, SOT-16. NEVER associate statistics.
// ---------------------------------------------------------------------------

export type CandidateInstitution = {
  code: string;
  name: string;
  level: InstitutionTypeCode;
  verification: "to_verify" | "site_to_confirm" | "to_identify";
  note: string;
};

export type InstitutionTypeCode = "NRH" | "RRH" | "GH" | "HC4" | "HC3" | "HC2" | "CLINIC" | "OTHER";

export const institutionTypes: readonly { code: InstitutionTypeCode; name: string; order: number }[] = [
  { code: "NRH", name: "National referral hospital", order: 1 },
  { code: "RRH", name: "Regional referral hospital", order: 2 },
  { code: "GH", name: "General hospital", order: 3 },
  { code: "HC4", name: "Health Centre IV", order: 4 },
  { code: "HC3", name: "Health Centre III", order: 5 },
  { code: "HC2", name: "Health Centre II", order: 6 },
  { code: "CLINIC", name: "Clinic", order: 7 },
  { code: "OTHER", name: "Other institution", order: 8 },
];

export const candidateInstitutions: readonly CandidateInstitution[] = [
  { code: "CAND-KIRUDDU", name: "Kiruddu National Referral Hospital", level: "NRH", verification: "to_verify", note: "Proposed candidate (S1 §13)." },
  { code: "CAND-KAWEMPE", name: "Kawempe National Referral Hospital", level: "NRH", verification: "to_verify", note: "Proposed candidate (S1 §13)." },
  { code: "CAND-MBARARA", name: "Mbarara Regional Referral Hospital", level: "RRH", verification: "to_verify", note: "Proposed candidate (S1 §13). Workforce engagement scheduled 16–18 Dec 2026." },
  { code: "CAND-MBALE", name: "Mbale Regional Referral Hospital", level: "RRH", verification: "to_verify", note: "Proposed candidate (S1 §13)." },
  { code: "CAND-WEST-NILE", name: "West Nile regional referral facility", level: "RRH", verification: "site_to_confirm", note: "Specific site to confirm (S1 §13)." },
  { code: "CAND-MITYANA", name: "Mityana General Hospital", level: "GH", verification: "to_verify", note: "Proposed candidate (S1 §13)." },
  { code: "CAND-IGANGA", name: "Iganga General Hospital", level: "GH", verification: "to_verify", note: "Proposed candidate (S1 §13)." },
  { code: "CAND-MANAFWA", name: "Manafwa Health Centre IV", level: "HC4", verification: "to_verify", note: "Facility designation to verify (S1 §13)." },
  { code: "CAND-BUNDIBUGYO", name: "Bundibugyo Health Centre IV", level: "HC4", verification: "to_verify", note: "Facility designation to verify (S1 §13)." },
  { code: "CAND-NORTHERN-HC3", name: "Selected Northern Uganda Health Centre III facilities", level: "HC3", verification: "to_identify", note: "To be identified (S1 §13)." },
];
