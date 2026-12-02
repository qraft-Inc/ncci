# Keycloak realm as code (ADR-004)

`ncci-realm.json` defines the `ncci` realm: roles that mirror `@ncci/authz`, a password policy,
brute-force protection, TOTP settings and OIDC clients for the platform (enabled), and for
Moodle (R3) and the CMS (R2), both disabled.

- **No secrets in Git.** Client secrets show the placeholder `**injected-at-deploy-time**`. They are set
  per environment from a secret file, never committed.
- **No users in Git.** Local demo users are created by a script (Sprint 1), with synthetic identities only.
- **MFA:** privileged roles (see `MFA_REQUIRED_ROLES` in `@ncci/authz`) must have TOTP configured.
  The platform checks the `amr`/`acr` claims and refuses access without MFA (enforced in Sprint 1).
- **Admin console:** never exposed publicly (ADR-006); reach it over an SSH tunnel.
- **Scope:** institutional scope is NOT carried in tokens; the platform reloads it from `core.user_scope`.
