import { describe, expect, it } from "vitest";
import { candidateInstitutions } from "@ncci/config";
import { generateSyntheticDataset } from "../src/index.ts";

describe("synthetic data generator", () => {
  it("is deterministic for a given seed", () => {
    expect(generateSyntheticDataset(1)).toEqual(generateSyntheticDataset(1));
    expect(generateSyntheticDataset(1)).not.toEqual(generateSyntheticDataset(2));
  });

  it("uses fictional institution names only (D-19)", () => {
    const data = generateSyntheticDataset();
    const text = JSON.stringify(data).toLowerCase();
    const realNameTokens = ["kiruddu", "kawempe", "mbarara", "mbale", "west nile", "mityana", "iganga", "manafwa", "bundibugyo", "kcca health"];
    for (const token of realNameTokens) expect(text).not.toContain(token);
    for (const c of candidateInstitutions) expect(text).not.toContain(c.name.toLowerCase());
    for (const f of data.facilities) expect(f.name.startsWith("Demo ")).toBe(true);
  });

  it("covers several institution types, a client group and small departments", () => {
    const data = generateSyntheticDataset();
    expect(new Set(data.facilities.map((f) => f.institutionType)).size).toBeGreaterThanOrEqual(5);
    expect(data.facilities.some((f) => f.clientGroupId)).toBe(true);
    expect(data.departments.some((d) => d.staffCount < 5)).toBe(true);
  });

  it("uses reserved example.org emails only", () => {
    const data = generateSyntheticDataset();
    for (const u of data.users) expect(u.workEmail.endsWith("@example.org")).toBe(true);
    for (const m of data.intake) expect(m.email.endsWith("@example.org")).toBe(true);
  });

  it("records data sharing only for engagements that reached that stage", () => {
    const data = generateSyntheticDataset();
    for (const e of data.engagements) {
      const reached = e.history.some((h) => h.to === "data_sharing");
      expect(!!e.dataSharing).toBe(reached);
    }
  });

  it("gives actions owner roles, never staff identifiers", () => {
    const data = generateSyntheticDataset();
    for (const a of data.actions) expect(a.ownerRole).not.toMatch(/\d{3,}/);
  });
});
