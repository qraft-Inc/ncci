# ADR-006 — Domains and service exposure

- **Status:** Accepted, 2 December 2026 (D-07)

## Decision

| Host | Service | Exposure |
|---|---|---|
| `nccipartners.com` (+ `www`) | Astro public site and Knowledge Hub | Public |
| `assess.nccipartners.com` | Monitoring & Assessment System (Next.js platform); respondent survey paths proxied to ODK Web Forms under `/s/…` | Public; sign-in required except the survey paths |
| `admin.nccipartners.com` | Programme administration (same Next.js app, admin navigation) | Public login page; MFA |
| `learn.nccipartners.com` | Moodle (R3) | Public; SSO via Keycloak |
| `auth.nccipartners.com` | Keycloak login and OIDC endpoints | Public endpoints only; the admin console is blocked at the proxy |
| `api.nccipartners.com` | Only if a separate API is needed | Not created by default |
| ODK Central admin, CMS admin, n8n, database, object storage | Internal services | **Not publicly exposed.** Private network, reached via VPN/SSH tunnel or an IP allow-list, with MFA |

## Consequences

- Respondents reach the survey through an NCCI hostname; ODK's management UI stays private.
- The reverse proxy does not log client IP addresses on survey paths ([ODK_INTEGRATION.md](../../architecture/ODK_INTEGRATION.md) §5).
