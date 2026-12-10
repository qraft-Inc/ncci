import { describe, expect, it } from "vitest";
import {
  PILLAR_CODES,
  activePartnerBranding,
  branding,
  candidateInstitutions,
  defaultDeliveryPackages,
  defaultEngagementStages,
  defaultProgrammePolicy,
  digitalSystems,
  domains,
  operatingCycle,
  pillarLabel,
  pillars,
  provisionalAggregationPolicy,
  readinessChecklist,
} from "../src/index.ts";

describe("SOT-01 four pillars", () => {
  it("has exactly the four authoritative pillars with fixed names", () => {
    expect(pillars.map((p) => [p.code, p.numeral, p.name])).toEqual([
      ["P1", "I", "Wellbeing & Mental Resilience"],
      ["P2", "II", "Decent Work & Social Protection"],
      ["P3", "III", "Socio-Economic Wellbeing & Security"],
      ["P4", "IV", "Professional Growth, Leadership & Innovation"],
    ]);
    expect(PILLAR_CODES).toEqual(["P1", "P2", "P3", "P4"]);
  });

  it("never uses the superseded Pillar II name", () => {
    const text = JSON.stringify(pillars.map(({ legacySlugs, ...rest }) => rest));
    expect(text).not.toMatch(/Protection & Sustainable Work/);
  });

  it("places occupational safety and rest-cycle management inside Pillar II (SOT-02)", () => {
    const p2 = pillars.find((p) => p.code === "P2")!;
    expect(p2.interventionAreas.join(" ")).toMatch(/Occupational safety/);
    expect(p2.interventionAreas.join(" ")).toMatch(/Rest-cycle management/);
  });

  it("formats labels with numerals", () => {
    expect(pillarLabel("P2")).toBe("II. Decent Work & Social Protection");
  });

  it("has unique slugs", () => {
    expect(new Set(pillars.map((p) => p.slug)).size).toBe(4);
  });
});

describe("SOT-03/04/11 ecosystem", () => {
  it("has three systems A, B, C", () => {
    expect(digitalSystems.map((s) => s.code)).toEqual(["A", "B", "C"]);
  });
  it("uses the confirmed operating cycle", () => {
    expect(operatingCycle.join(" → ")).toBe(
      "Monitor → Assess → Diagnose → Recommend → Implement → Develop → Follow up → Document → Scale",
    );
  });
  it("uses nccipartners.com and no legacy domain", () => {
    expect(domains.site).toBe("https://nccipartners.com");
    expect(JSON.stringify(domains)).not.toMatch(/ncci-uganda/);
  });
});

describe("SOT-05/06 delivery and fees", () => {
  it("offers configurable 2-, 3- and 5-day packages, not tied to facility level", () => {
    const days = defaultDeliveryPackages.filter((p) => p.kind === "learning_package").map((p) => p.durationDays);
    expect(days).toEqual([2, 3, 5]);
    expect(JSON.stringify(defaultDeliveryPackages)).not.toMatch(/NRH|RRH|HC4|level/i);
  });
  it("has no active fee version by default", () => {
    expect(defaultProgrammePolicy.activeFeeScheduleVersion).toBeNull();
  });
});

describe("SOT-07/08 engagement", () => {
  it("recommends but does not enforce Pillar I first", () => {
    expect(defaultProgrammePolicy.pillar1First).toBe("recommend");
  });
  it("follows the approved journey order", () => {
    const journey = defaultEngagementStages.filter((s) => !s.terminal).map((s) => s.name);
    expect(journey).toEqual([
      "Candidate institution",
      "Initial engagement",
      "Leadership orientation",
      "Readiness assessment",
      "Participation approval",
      "Data-sharing arrangements",
      "Workforce baseline",
      "Findings review",
      "Recommendations",
      "Institutional action plan",
      "Intervention implementation",
      "Continuous learning",
      "Follow-up monitoring",
      "Programme documentation",
    ]);
  });
  it("disables real data collection by default (SOT-14)", () => {
    expect(defaultProgrammePolicy.realDataCollectionEnabled).toBe(false);
  });
});

describe("SOT-10 branding", () => {
  it("shows no partner branding unless activated and authorised", () => {
    expect(activePartnerBranding()).toEqual([]);
    expect(
      activePartnerBranding([
        { code: "X", name: "X", activated: true, authorisationReference: null, authorisedOn: null, logoPath: null },
      ]),
    ).toEqual([]);
    expect(
      activePartnerBranding([
        { code: "X", name: "X", activated: true, authorisationReference: "REF/1", authorisedOn: "2027-01-01", logoPath: null },
      ]),
    ).toHaveLength(1);
  });
  it("lists the consultation partners and consortium members, all switched off until authorised (D-38)", () => {
    expect(branding.partners.map((p) => p.code)).toEqual(["SHHMU", "MOH", "CEC", "QRAFT", "TNU", "AFHIRI"]);
    for (const p of branding.partners) {
      expect(p.activated, p.code).toBe(false);
      expect(p.authorisationReference, p.code).toBeNull();
    }
    expect(branding.partners.filter((p) => p.memberOf === "CEC").map((p) => p.code)).toEqual(["QRAFT", "TNU", "AFHIRI"]);
  });

  it("explains each pillar through one lens and one guiding question (D-40)", () => {
    expect(pillars.map((p) => [p.lens, p.lensAim, p.guidingQuestion])).toEqual([
      ["The person", "Live well", "Am I well?"],
      ["The workplace", "Work well", "Is my work environment decent?"],
      ["The livelihood", "Live securely", "Can I sustain myself and my household?"],
      ["The profession", "Grow professionally", "Am I growing?"],
    ]);
    for (const p of pillars) expect(p.focus.length, p.code).toBeGreaterThan(20);
  });

  it("does not describe NCCI as a government body", () => {
    expect(JSON.stringify(branding)).not.toMatch(/Republic of Uganda/);
  });
});

describe("SOT-13 aggregation policy", () => {
  it("is provisional", () => {
    expect(provisionalAggregationPolicy.status).toBe("provisional");
    expect(provisionalAggregationPolicy.allowFreeText).toBe(false);
    expect(provisionalAggregationPolicy.maxBreakdownDimensions).toBe(1);
  });
});

describe("SOT-16 candidate register", () => {
  it("lists candidates with verification status and no statistics", () => {
    expect(candidateInstitutions.length).toBeGreaterThanOrEqual(10);
    for (const c of candidateInstitutions) {
      expect(Object.keys(c).sort()).toEqual(["code", "level", "name", "note", "verification"]);
    }
  });
});

describe("readiness checklist", () => {
  it("is a draft with unique item codes and no personal-data items", () => {
    expect(readinessChecklist.status).toBe("draft");
    const codes = readinessChecklist.items.map((i) => i.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(JSON.stringify(readinessChecklist)).not.toMatch(/staff id|national id|phone number|date of birth|salary/i);
  });
});
