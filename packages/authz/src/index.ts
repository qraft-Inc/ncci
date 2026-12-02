/**
 * @ncci/authz — role catalogue, permission matrix and institutional scope checks.
 * Mirrors docs/product/USER_ROLES_AND_PERMISSIONS.md. The database repeats scope checks with RLS.
 *
 * Principles:
 * - Deny by default. A permission exists only if it is listed here.
 * - Scope is re-checked on the server for every request (never trusted from the token alone).
 * - Oversight privileges are never connected to commercial data (SOT-12).
 * - No role can read raw answers linked to a person — there is no such permission.
 */

export const ROLES = [
  "facility_focal",
  "facility_leader",
  "group_viewer",
  "ncci_engagement",
  "ncci_analyst",
  "ncci_admin",
  "oversight_viewer",
  "sys_admin",
] as const;
export type Role = (typeof ROLES)[number];

/** Roles that must complete TOTP MFA (ADR-004). */
export const MFA_REQUIRED_ROLES: readonly Role[] = [
  "ncci_admin",
  "ncci_analyst",
  "ncci_engagement",
  "oversight_viewer",
  "group_viewer",
  "sys_admin",
];

/** Roles defined but not yet enabled (oversight dashboards are R5; Q-06). */
export const DISABLED_ROLES: readonly Role[] = ["oversight_viewer"];

export const PERMISSIONS = [
  "intake.read",
  "intake.triage",
  "facility_profile.edit",
  "departments.manage",
  "survey_link.view",
  "response_tracker.view",
  "dashboard.facility.view",
  "dashboard.programme.view",
  "report.released.download",
  "report.generate",
  "report.review_release",
  "scoring.run",
  "export.deidentified",
  "engagement.manage",
  "readiness.enter",
  "readiness.view",
  "recommendation.manage",
  "recommendation.decide",
  "action.update",
  "improve.view",
  "candidates.manage",
  "fees.view",
  "fees.manage",
  "indicative_proposal.view_own",
  "config.manage",
  "facilities.manage",
  "facilities.create_candidate",
  "waves.manage",
  "instruments.publish",
  "users.manage",
  "audit.read",
  "governance_gates.record",
  "oversight.findings.view",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

/** Scope kind each permission is evaluated against. */
type ScopeRule = "global" | "facility";

const PERMISSION_SCOPE: Record<Permission, ScopeRule> = {
  "intake.read": "global",
  "intake.triage": "global",
  "facility_profile.edit": "facility",
  "departments.manage": "facility",
  "survey_link.view": "facility",
  "response_tracker.view": "facility",
  "dashboard.facility.view": "facility",
  "dashboard.programme.view": "global",
  "report.released.download": "facility",
  "report.generate": "facility",
  "report.review_release": "facility",
  "scoring.run": "global",
  "export.deidentified": "global",
  "engagement.manage": "global",
  "readiness.enter": "facility",
  "readiness.view": "facility",
  "recommendation.manage": "facility",
  "recommendation.decide": "facility",
  "action.update": "facility",
  "improve.view": "facility",
  "candidates.manage": "global",
  "fees.view": "global",
  "fees.manage": "global",
  "indicative_proposal.view_own": "facility",
  "config.manage": "global",
  "facilities.manage": "global",
  "facilities.create_candidate": "global",
  "waves.manage": "global",
  "instruments.publish": "global",
  "users.manage": "global",
  "audit.read": "global",
  "governance_gates.record": "global",
  "oversight.findings.view": "facility",
};

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  facility_focal: [
    "facility_profile.edit", "departments.manage", "survey_link.view", "response_tracker.view",
    "dashboard.facility.view", "report.released.download", "readiness.enter", "readiness.view",
    "action.update", "improve.view",
  ],
  facility_leader: [
    "survey_link.view", "response_tracker.view", "dashboard.facility.view", "report.released.download",
    "readiness.view", "recommendation.decide", "action.update", "improve.view", "indicative_proposal.view_own",
  ],
  group_viewer: [
    "response_tracker.view", "dashboard.facility.view", "dashboard.programme.view", "report.released.download",
    "readiness.view", "improve.view",
  ],
  ncci_engagement: [
    "intake.read", "intake.triage", "engagement.manage", "readiness.enter", "readiness.view",
    "recommendation.manage", "action.update", "improve.view", "candidates.manage", "fees.view",
    "facilities.create_candidate", "report.released.download",
  ],
  ncci_analyst: [
    "facility_profile.edit", "survey_link.view", "response_tracker.view", "dashboard.facility.view",
    "dashboard.programme.view", "report.released.download", "report.generate", "scoring.run",
    "export.deidentified", "readiness.view", "recommendation.manage", "improve.view",
  ],
  ncci_admin: [
    "intake.read", "intake.triage", "facility_profile.edit", "departments.manage", "survey_link.view",
    "response_tracker.view", "dashboard.facility.view", "dashboard.programme.view", "report.released.download",
    "report.review_release", "scoring.run", "export.deidentified", "engagement.manage", "readiness.enter",
    "readiness.view", "recommendation.manage", "recommendation.decide", "action.update", "improve.view",
    "candidates.manage", "fees.view", "fees.manage", "config.manage", "facilities.manage",
    "facilities.create_candidate", "waves.manage", "instruments.publish", "users.manage", "audit.read",
    "governance_gates.record",
  ],
  oversight_viewer: ["oversight.findings.view", "improve.view"],
  sys_admin: [],
};

/** Permissions that expose commercial data (fees, packages purchased, pipeline). */
export const COMMERCIAL_PERMISSIONS: readonly Permission[] = [
  "engagement.manage", "fees.view", "fees.manage", "intake.read", "candidates.manage", "indicative_proposal.view_own",
];

export type Scope =
  | { kind: "all" }
  | { kind: "facility"; facilityId: string }
  | { kind: "group"; clientGroupId: string };

export type Principal = {
  userId: string;
  roles: readonly Role[];
  scopes: readonly Scope[];
  mfaSatisfied: boolean;
  active: boolean;
};

export type Resource = { facilityId: string; clientGroupId: string | null } | null;

export type Decision = { allowed: true } | { allowed: false; reason: string };

export function permissionsOf(roles: readonly Role[]): Set<Permission> {
  const out = new Set<Permission>();
  for (const r of roles) {
    if (DISABLED_ROLES.includes(r)) continue;
    for (const p of ROLE_PERMISSIONS[r]) out.add(p);
  }
  return out;
}

export function scopeCovers(scopes: readonly Scope[], resource: NonNullable<Resource>): boolean {
  return scopes.some(
    (s) =>
      s.kind === "all" ||
      (s.kind === "facility" && s.facilityId === resource.facilityId) ||
      (s.kind === "group" && resource.clientGroupId !== null && s.clientGroupId === resource.clientGroupId),
  );
}

/** The single authorisation decision point. Deny by default. */
export function can(principal: Principal, permission: Permission, resource: Resource = null): Decision {
  if (!principal.active) return { allowed: false, reason: "inactive_user" };
  if (principal.roles.some((r) => MFA_REQUIRED_ROLES.includes(r)) && !principal.mfaSatisfied) {
    return { allowed: false, reason: "mfa_required" };
  }
  if (!permissionsOf(principal.roles).has(permission)) return { allowed: false, reason: "no_permission" };

  if (PERMISSION_SCOPE[permission] === "facility") {
    if (!resource) return { allowed: false, reason: "resource_required" };
    if (!scopeCovers(principal.scopes, resource)) return { allowed: false, reason: "out_of_scope" };
  } else if (permission === "dashboard.programme.view") {
    // Programme view needs all-facility or group scope; facility-scoped users never see it.
    if (!principal.scopes.some((s) => s.kind === "all" || s.kind === "group")) {
      return { allowed: false, reason: "out_of_scope" };
    }
  }
  return { allowed: true };
}

/** Separation-of-duties checks applied when granting roles (USER_ROLES_AND_PERMISSIONS §4). */
export function validateRoleSet(roles: readonly Role[]): string[] {
  const problems: string[] = [];
  if (roles.includes("oversight_viewer") && roles.some((r) => r !== "oversight_viewer" && ROLE_PERMISSIONS[r].some((p) => COMMERCIAL_PERMISSIONS.includes(p)))) {
    problems.push("oversight_viewer cannot be combined with a role that sees commercial data (S0 §11)");
  }
  if (roles.includes("sys_admin") && roles.length > 1) {
    problems.push("sys_admin is an infrastructure role and cannot hold application data roles");
  }
  return problems;
}

/** Two-person rule for report release (RPT-02). */
export function canRelease(principal: Principal, report: { generatedBy: string; facilityId: string; clientGroupId: string | null }): Decision {
  const base = can(principal, "report.review_release", { facilityId: report.facilityId, clientGroupId: report.clientGroupId });
  if (!base.allowed) return base;
  if (report.generatedBy === principal.userId) return { allowed: false, reason: "two_person_rule" };
  return { allowed: true };
}

/** Out-of-scope resources answer as not found, to avoid confirming that they exist. */
export const OUT_OF_SCOPE_STATUS = 404;
