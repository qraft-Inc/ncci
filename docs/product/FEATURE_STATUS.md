# Feature Status Register

| | |
|---|---|
| Updated | 2 December 2026 (end of Sprint 0) |
| Statuses | **planned** → **implemented** (code exists) → **tested** (automated tests pass) → **accepted** (programme lead signed off against ACCEPTANCE_CRITERIA) → **deployed** (running in a named environment) |
| Rule | A feature moves forward only with evidence: a test file, a review note or an environment. Nothing is "deployed" to production during the R1 build. |

## Sprint 0 — Foundation

| ID | Feature | Status | Evidence | Notes |
|---|---|---|---|---|
| E0-01 | Recoverable baseline | tested | Tag `baseline/pre-sprint0` at commit d0473a2 | Restore with `git checkout baseline/pre-sprint0` |
| E0-02 | Monorepo; Astro moved to `apps/web/` | tested | `apps/web/test/site.test.ts`; `git mv` keeps history | URLs, assets and design preserved |
| E0-03 | Shared TypeScript and editor config | tested | `npm run typecheck` clean | — |
| E0-04 | `@ncci/config` (pillars, systems, cycle, packages, journey, policy, branding, domains, aggregation policy, candidate register, readiness) | tested | `packages/config/test/config.test.ts` (18 tests) | Values marked draft or provisional where not approved |
| E0-05 | `@ncci/design-tokens` | implemented | Used by the website build | No visual regression tests yet |
| E0-06 | Database migrations 0001–0003 | tested | `packages/db/test/db.test.ts` (20 tests) on PGlite | Not yet run against PostgreSQL 16 (no Docker on the dev machine) |
| E0-07 | DB integrity, roles, RLS, audit chain, real-data gate | tested | Same | — |
| E0-08 | `@ncci/authz` | tested | `packages/authz/test/authz.test.ts` | Not yet wired to an app (Sprint 1) |
| E0-09 | `@ncci/synthetic-data` | tested | `packages/synthetic-data/test/` | Survey responses and scores: Sprint 1 |
| E0-10 | Website corrections (Pillar II name, no government branding, partner branding off, nccipartners.com, self-hosted fonts, configurable packages) | tested | `apps/web/test/site.test.ts` | Awaiting programme-lead review of wording |
| E0-11 | Keycloak realm as code, Docker Compose | implemented | `infra/` | **Not run**: Docker is unavailable on this machine |
| E0-12 | CI workflow | implemented | `.github/workflows/ci.yml` | First run on the first push |
| E0-13 | CLAUDE.md, AGENTS.md, this register | implemented | — | — |

## Hosting

| ID | Feature | Status | Evidence | Notes |
|---|---|---|---|---|
| H-01 | Netlify configuration for the public website (D-35): build, security headers, legacy redirect, branded 404 page | tested | `netlify.toml`; `apps/web/test/site.test.ts` (Netlify hosting) | **Deployed** once the programme team connects the repository in Netlify. Menu pages not yet built show the "being prepared" 404 page. |
| H-02 | Brand refresh (D-36, docs/BRAND.md): tokens, header and footer, home page, pillar hub and pages, Digital Ecosystem, 404 page, style guide, print stylesheet | tested | `apps/web/test/site.test.ts` (brand governance), Lighthouse and axe in `CHANGELOG-UIUX.md` | Branch `ui-ux-brand-refresh`; deployed after review and merge |
| H-03 | Resources page with the Master Concept Note PDF (D-37), self-hosted and checksum-tested | tested | `apps/web/test/site.test.ts` | Deployed after merge to `main` |
| H-04 | Home-page "Prepared in consultation with" partners section (D-38) | tested | `apps/web/test/site.test.ts`, `packages/config/test/config.test.ts` | **Hidden** until partner authorisations are recorded (D-34) |
| H-05 | Website wording: no "pilot" (D-39) | tested | `apps/web/test/site.test.ts` | Concept note PDF unchanged (D-37) |
| H-06 | Pillar lenses and guiding questions on the website (D-40) | tested | `apps/web/test/site.test.ts`, `packages/config/test/config.test.ts` | Official names unchanged |

## Sprint 1 — Mbarara demonstration (M0)

| ID | Feature | Status |
|---|---|---|
| E1-01 | Next.js platform shell | planned |
| E1-02 | Auth (Keycloak OIDC) and demo-mode sign-in (needs D-30) | planned |
| E1-03 | Data layer (typed DB access, scope context, audit helper) | planned |
| E1-04 | Website pages (About, pillars, How It Works, Institutions, Ecosystem, Resources, Contact, previews) | planned |
| E1-05 | EOI and contact intake | planned |
| E1-06 | Engagement pipeline | planned |
| E1-07 | Readiness assessment | planned |
| E1-08 | Illustrative facility dashboard (synthetic) | planned |
| E1-09 | Recommendation and action registers | planned |
| E1-10 | Sample institutional report | planned |
| E1-11 | Questionnaire preview (stores nothing) | planned |
| E1-12 | Draft instrument 0.1.0-draft | planned |
| E1-13 | Demo packaging and rehearsal | planned |

## Releases R1 (remainder) to R5

All **planned**. See IMPLEMENTATION_BACKLOG.md and PRD.md §8.

## Never enabled without approval

| Capability | State | Unlocks when |
|---|---|---|
| Real workforce data collection | **Disabled** (DB trigger, `realDataCollectionEnabled = false`) | G1–G10 passed and recorded by two people, production environment, policy enabled |
| Partner or government branding | **Off** | Written authorisation recorded (D-34) |
| Oversight dashboards | **Disabled** role | R5 and approval of authorised oversight access |
| Outbound email and external communications | **Off** | Approval |
| Production deployment | **None** | Deployment-plan gates |
