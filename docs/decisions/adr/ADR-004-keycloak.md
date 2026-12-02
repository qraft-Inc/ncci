# ADR-004 — Keycloak for identity and access

- **Status:** Accepted, 2 December 2026 (D-05)

## Context

NCCI needs single sign-on across the programme application, the future Moodle LMS (R3) and the CMS (R2); MFA for privileged users; and institution-scoped roles. Survey respondents never authenticate.

## Decision

- **Keycloak** at `auth.nccipartners.com`, realm `ncci`, defined as code in `infra/keycloak/` (no secrets in Git).
- Realm roles mirror `packages/authz` roles. **Institutional scope is not trusted from the token alone**: the platform reloads scope from `core.user_scope` on every request.
- TOTP is required for privileged roles: `ncci_admin`, `ncci_analyst`, `ncci_engagement`, `oversight_viewer`, `group_viewer` and `sys_admin`. The Keycloak admin console is not publicly exposed.
- The Next.js platform signs in via OIDC (Auth.js with the Keycloak provider).
- **Demo-mode sign-in (pending D-30):** a role-switcher available only in synthetic-only `local` or `demo` environments, and impossible to enable in production (startup assertion).

## Consequences

- One more service (JVM) to run. In return it provides MFA, password policy, brute-force protection, and OIDC for Moodle and the CMS without custom code.
