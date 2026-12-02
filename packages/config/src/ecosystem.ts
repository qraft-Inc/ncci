/**
 * The three core digital systems, the operating cycle and the domain map.
 * Source of truth: SOT-03, SOT-04, SOT-11. Authority: S1 §8, §10; S0 §4, §5, §11.
 */

export type SystemCode = "A" | "B" | "C";

export type DigitalSystem = {
  code: SystemCode;
  name: string;
  shortName: string;
  responsibilities: readonly string[];
  host: string;
  release: string;
};

export const digitalSystems: readonly DigitalSystem[] = [
  {
    code: "A",
    name: "Health Workforce Monitoring & Assessment System",
    shortName: "Monitoring & Assessment",
    responsibilities: [
      "Institutional readiness assessments",
      "Healthcare worker baseline assessments",
      "Continuous monitoring",
      "Assessment reports",
      "Institutional recommendations",
      "Midline and endline assessments",
      "Programme evidence",
      "Authorised oversight dashboards",
    ],
    host: "assess.nccipartners.com",
    release: "R1 (oversight dashboards in R5)",
  },
  {
    code: "B",
    name: "NCCI Learning Academy",
    shortName: "Learning Academy",
    responsibilities: [
      "Continuous workforce development",
      "Courses across all four pillars",
      "Hospital learning cohorts",
      "Blended learning",
      "Learning assessments",
      "Completion tracking",
      "Certificates of completion",
      "Professional development pathways",
    ],
    host: "learn.nccipartners.com",
    release: "R3",
  },
  {
    code: "C",
    name: "NCCI Knowledge & Documentation Hub",
    shortName: "Knowledge & Documentation Hub",
    responsibilities: [
      "Public programme information",
      "Institutional engagement",
      "Programme documentation",
      "Hospital implementation stories",
      "Approved impact evidence",
      "Research and publications",
      "Resources",
      "Knowledge management and institutional learning",
    ],
    host: "nccipartners.com",
    release: "Public website in R1; editorial CMS in R2",
  },
] as const;

/** The shared programme administration layer supports all three systems. */
export const administrationLayer = {
  name: "Programme administration",
  host: "admin.nccipartners.com",
  responsibilities: [
    "Institution registry",
    "Engagement pipeline",
    "Identity and access (Keycloak)",
    "Configuration",
    "Audit",
  ],
} as const;

/** SOT-04: the NCCI operating cycle. */
export const operatingCycle = [
  "Monitor",
  "Assess",
  "Diagnose",
  "Recommend",
  "Implement",
  "Develop",
  "Follow up",
  "Document",
  "Scale",
] as const;

/** SOT-11: domain map. Internal services are deliberately absent (not publicly exposed). */
export const domains = {
  primary: "nccipartners.com",
  site: "https://nccipartners.com",
  assess: "https://assess.nccipartners.com",
  admin: "https://admin.nccipartners.com",
  learn: "https://learn.nccipartners.com",
  auth: "https://auth.nccipartners.com",
  /** Only created if a separate API endpoint is required. */
  api: "https://api.nccipartners.com",
} as const;
