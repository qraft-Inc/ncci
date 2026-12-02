# Deployment Plan

| | |
|---|---|
| Status | **v0.2 (2 December 2026). Nothing is deployed to production.** No external communications are activated without approval. |
| Date | 2 December 2026 |
| Related | [Architecture](../architecture/SYSTEM_ARCHITECTURE.md) · [Threat model](../security/THREAT_MODEL.md) · [Data governance](../security/DATA_GOVERNANCE.md) · Decisions D-06, D-07, D-24 |

## 1. Environments

| Environment | Purpose | Data | Access | Created when |
|---|---|---|---|---|
| `local` | Development | Synthetic (seed) | Developer machine | Sprint 0 |
| `ci` | Automated tests, ephemeral | Synthetic (seed) | CI runner | Sprint 0 |
| `staging` | Integration, UAT, demos | **Synthetic only** (asserted at startup) | NCCI team + testers; HTTP basic auth or IP allow-list in front of everything, including the public site; `noindex` | Sprint 7 (E9-05) |
| `production` | Live service | Real data | Per roles | **Only after §6 gates and written approval.** Not part of R1. |

## 2. Runtime topology (staging; production mirrors it)

Docker Compose on a single VPS (S2 §8 sizing: 4 vCPU, 8 GB RAM, 100+ GB disk), behind Caddy:

| Host (D-07) | Service | Notes |
|---|---|---|
| `staging.nccipartners.com` | Astro static build (served by Caddy) | Basic auth on staging |
| `assess.staging…` / `admin.staging…` | Next.js platform (one container) | Hostname selects the default navigation; the same authorisation applies to both |
| `forms.staging…` | ODK Central (its own compose stack, `SSL_TYPE=upstream`) | Access logs without client IPs |
| `id.staging…` | Keycloak | Admin console reachable only via SSH tunnel |
| (internal) | Worker, PostgreSQL 16, MinIO | Not exposed; private Docker network |

Host hardening (S2 §8): SSH keys only; firewall open to 22/80/443 only; fail2ban; unattended security updates; non-root containers; pinned image digests; disk encryption where the provider supports it.

## 3. Build and release pipeline

```text
PR → CI (lint, types, unit, e2e on compose, axe, Lighthouse, grants test,
         forbidden-fields test, npm audit, secret scan, image scan)
   → merge to main
   → build images (tagged with git SHA, SBOM attached)
   → deploy to staging (manual approval in Sprint 7 onward)
   → smoke tests (health endpoints, sign-in, synthetic dashboard renders)
```

- DB migrations run as a separate `migrator` step before the app starts; every migration is forward-only and reviewed. Destructive migrations need a documented backup point.
- Rollback: redeploy the previous image tag. Migrations are written to be backward-compatible for one release (expand → migrate → contract).
- The public site is a static artefact; it can be rolled back by switching the served directory.

## 4. Configuration and secrets

| Item | Where | Rule |
|---|---|---|
| DB passwords per role, Keycloak client secrets, MinIO keys, ODK API credentials | Secret files on the host (root-only, 0400) or a secrets manager; injected as env | Never in Git; rotated on staff change and at least yearly |
| ODK form private key (if D-27 = on) | Worker secret only | Never on the ODK server; backed up offline in two places |
| Backup encryption key | Offline + password manager, held by two named people | Tested at each restore test |
| Keycloak realm config | Git (export without secrets) | Reviewed like code |

## 5. Backups, monitoring and operations

| Area | Plan |
|---|---|
| Backups | Nightly `pg_dump` per database (platform, Keycloak, ODK) + MinIO objects → encrypted with restic/age → off-site storage under NCCI's control (S2: the provider's own backups are not relied on). 35-day retention. |
| Restore test | Quarterly, to a clean host; result recorded (AC-NFR-03). |
| Monitoring | Uptime checks on all hosts; disk, CPU and memory alerts; certificate expiry alerts; worker job failure alerts (sync, scoring). |
| Logs | Structured JSON; field allow-list; no bodies or answers; 30-day retention; access via SSH only. |
| Error tracking | Self-hosted, or a hosted service with personal-data scrubbing and a region approved under D-06; off by default in staging. |
| Patching | OS automatic security updates; monthly dependency update PR; ODK Central and Keycloak upgrades tested on staging first. |
| Runbooks | Add a facility · open a round · close and score · release a report · rotate keys · restore backup · respond to an incident (E9-06). |

## 6. Production gates (all required, none part of R1)

Production is created only when **every** item is complete and the programme lead approves in writing.

| # | Gate | Reference |
|---|---|---|
| P1 | R1 accepted on staging (ACCEPTANCE_CRITERIA §10) | — |
| P2 | Data governance gates G1–G10 complete | DATA_GOVERNANCE §9 |
| P3 | Hosting provider and location decided with legal advice; processing agreement signed | D-06, D-15 |
| P4 | Domain ownership confirmed; DNS, SPF/DKIM/DMARC configured | D-07 |
| P5 | Ownership, maintenance and support model agreed; named administrators with MFA | D-24 |
| P6 | Independent security test (penetration test or equivalent) passed; findings closed | THREAT_MODEL |
| P7 | Backup restore and incident response rehearsed on the production configuration | §5 |
| P8 | Synthetic data absent (startup assertion) and seed scripts disabled in the production image | DATA_GOVERNANCE §10 |
| P9 | Public site editorial review: no unauthorised branding or unverified claims | D-18 |

Note: the public website is static and holds no personal data, so it could be published before the platform. It is still **not** published in Phase 0. Publishing it is a separate decision for the programme lead once D-07 and D-18 are settled and the content is reviewed.

## 7. Phase 0 status

| Item | Status |
|---|---|
| Any deployment | **None** |
| Domains or DNS changes | None |
| Real data | None |
| Infrastructure provisioned | None |

## Additions in v0.2

- **Public website on Netlify (D-35):** the static site in `apps/web` is hosted on Netlify. `netlify.toml` at the repository root builds with `npm run build:web` on Node 22 and publishes `apps/web/dist`. It sets security headers (a same-origin CSP, HSTS, `frame-ancestors 'none'`) and redirects the legacy Pillar II slug. Netlify deploys `main` as production. Pull requests get Netlify deploy previews if they are enabled in the Netlify UI. Keep Netlify Analytics, form detection and snippet injection **off** (no trackers, rule 13). This covers only the website; everything else in this plan is unchanged.

- **Environments:** `local`, `ci`, `demo`, `staging`, `production`. **`demo`** is the Mbarara demonstration (M0) on the presenter's laptop. It holds synthetic data only (DB trigger), works offline and is used only by the presenter. Demo-mode sign-in is available only if D-30 is approved, and the setup is ready by 14 December 2026 (D-33 pending). Staging is synthetic-only and access-restricted, and is provisioned only when approved.
- **Domain map (ADR-006):** `nccipartners.com`, `assess.`, `admin.`, `learn.`, `auth.` (Keycloak), and `api.` only if needed. ODK Central, n8n, the CMS admin, the database and object storage are never publicly exposed. Only the survey paths are proxied through `assess.`. The legacy `ncci-uganda.org` domain is not used.
- **Node.js:** Astro 7.4.x (patched for a security advisory) requires Node ≥ 22.23.4. `.nvmrc` pins 22.23. On machines with older Node, use `npm run build:web:npx-node`, which runs a project-local Node through npx and changes nothing system-wide.
- **Local services without Docker:** tests and the local or demo database use PGlite (`npm run db:seed:pglite`). Where Docker is available, Docker Compose (`infra/compose/docker-compose.local.yml`) provides Postgres, Keycloak and Mailpit, bound to `127.0.0.1` only.
- **CI:** `.github/workflows/ci.yml` runs the dependency audit, type-check, website build, all tests and the secret and synthetic-data guards on every pull request and every push to `main`. CI deploys nothing.
- **Destructive infrastructure operations:** none are scripted. Database scripts refuse `staging` and `production`.
