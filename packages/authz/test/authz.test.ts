import { describe, expect, it } from "vitest";
import {
  COMMERCIAL_PERMISSIONS,
  PERMISSIONS,
  ROLES,
  ROLE_PERMISSIONS,
  can,
  canRelease,
  permissionsOf,
  validateRoleSet,
  type Principal,
  type Role,
} from "../src/index.ts";

const A = { facilityId: "fac-A", clientGroupId: null };
const B = { facilityId: "fac-B", clientGroupId: "grp-1" };
const C = { facilityId: "fac-C", clientGroupId: "grp-1" };

function principal(roles: Role[], scopes: Principal["scopes"], mfa = true): Principal {
  return { userId: "u1", roles, scopes, mfaSatisfied: mfa, active: true };
}

describe("deny by default", () => {
  it("denies everything to a user with no roles", () => {
    const p = principal([], [{ kind: "all" }]);
    for (const perm of PERMISSIONS) expect(can(p, perm, A).allowed).toBe(false);
  });

  it("denies inactive users", () => {
    const p = { ...principal(["ncci_admin"], [{ kind: "all" }]), active: false };
    expect(can(p, "audit.read")).toEqual({ allowed: false, reason: "inactive_user" });
  });

  it("gives sys_admin no application data permissions", () => {
    expect(ROLE_PERMISSIONS.sys_admin).toEqual([]);
  });
});

describe("institutional scope", () => {
  it("lets a focal person see only their own institution", () => {
    const p = principal(["facility_focal"], [{ kind: "facility", facilityId: "fac-A" }]);
    expect(can(p, "dashboard.facility.view", A).allowed).toBe(true);
    expect(can(p, "dashboard.facility.view", B)).toEqual({ allowed: false, reason: "out_of_scope" });
    expect(can(p, "dashboard.programme.view").allowed).toBe(false);
  });

  it("lets a group viewer see every institution in the group and nothing else", () => {
    const p = principal(["group_viewer"], [{ kind: "group", clientGroupId: "grp-1" }]);
    expect(can(p, "dashboard.facility.view", B).allowed).toBe(true);
    expect(can(p, "dashboard.facility.view", C).allowed).toBe(true);
    expect(can(p, "dashboard.facility.view", A).allowed).toBe(false);
    expect(can(p, "dashboard.programme.view").allowed).toBe(true);
  });

  it("requires a resource for facility-scoped permissions", () => {
    const p = principal(["facility_focal"], [{ kind: "facility", facilityId: "fac-A" }]);
    expect(can(p, "dashboard.facility.view")).toEqual({ allowed: false, reason: "resource_required" });
  });
});

describe("MFA", () => {
  it("blocks privileged roles until MFA is satisfied", () => {
    const p = principal(["ncci_admin"], [{ kind: "all" }], false);
    expect(can(p, "audit.read")).toEqual({ allowed: false, reason: "mfa_required" });
    expect(can({ ...p, mfaSatisfied: true }, "audit.read").allowed).toBe(true);
  });
});

describe("separation of oversight and commerce (S0 §11)", () => {
  it("gives the oversight role no commercial permissions", () => {
    for (const p of ROLE_PERMISSIONS.oversight_viewer) expect(COMMERCIAL_PERMISSIONS).not.toContain(p);
  });

  it("keeps the oversight role disabled until R5", () => {
    expect(permissionsOf(["oversight_viewer"]).size).toBe(0);
  });

  it("rejects combining oversight with commercial roles", () => {
    expect(validateRoleSet(["oversight_viewer", "ncci_engagement"])).toHaveLength(1);
    expect(validateRoleSet(["oversight_viewer"])).toEqual([]);
  });

  it("never gives facility or group roles fee management or the pipeline", () => {
    for (const r of ["facility_focal", "facility_leader", "group_viewer"] as const) {
      expect(ROLE_PERMISSIONS[r]).not.toContain("engagement.manage");
      expect(ROLE_PERMISSIONS[r]).not.toContain("fees.view");
      expect(ROLE_PERMISSIONS[r]).not.toContain("fees.manage");
    }
  });
});

describe("raw data", () => {
  it("has no permission that exposes individual answers", () => {
    for (const p of PERMISSIONS) expect(p).not.toMatch(/raw|answer|individual/);
  });

  it("limits de-identified exports to the analyst and admin", () => {
    const holders = ROLES.filter((r) => ROLE_PERMISSIONS[r].includes("export.deidentified"));
    expect(holders.sort()).toEqual(["ncci_admin", "ncci_analyst"]);
  });
});

describe("report release", () => {
  it("applies the two-person rule", () => {
    const admin = principal(["ncci_admin"], [{ kind: "all" }]);
    expect(canRelease(admin, { generatedBy: "u1", ...A })).toEqual({ allowed: false, reason: "two_person_rule" });
    expect(canRelease(admin, { generatedBy: "u2", ...A }).allowed).toBe(true);
  });
});

describe("sys_admin isolation", () => {
  it("cannot be combined with application roles", () => {
    expect(validateRoleSet(["sys_admin", "ncci_admin"])).toHaveLength(1);
  });
});
