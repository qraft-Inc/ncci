# NCCI Digital Ecosystem — instructions for AI coding agents

> `CLAUDE.md` and `AGENTS.md` must stay identical. Change both in the same commit.

The National Care for Caretakers Initiative (NCCI) is a programme to strengthen the wellbeing, safety, welfare and professional growth of Uganda's health workforce. This repository holds:

- the public website, `nccipartners.com`
- the programme platform: System A (Monitoring & Assessment) plus the shared administration layer
- shared packages

Later releases add the Knowledge Hub CMS (R2) and the Moodle Learning Academy (R3).

## Current phase

- **Phase 0 is approved; Sprint 0 (foundation) is complete.** Next is Sprint 1: the Mbarara demonstration slice, M0, ready by 14 December 2026.
- **Authoritative sources:** the Final Master Concept Note (December 2026) and the Phase 0 approval. They are recorded in `docs/decisions/SOURCE_OF_TRUTH.md`, which wins over every older document.
- **Do not silently modify or reinterpret the programme.** If something conflicts, record it under "Outstanding issues" in that file and continue.
- **Decisions and open questions** are in `docs/decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md` and the ADRs in `docs/decisions/adr/`. Record any new decision there (outcome, date, approver) before acting on it.

## Read first

| Topic | File |
|---|---|
| Authoritative decisions and superseded requirements | `docs/decisions/SOURCE_OF_TRUTH.md` |
| What we are building, releases R1–R5 | `docs/product/PRD.md` |
| Mbarara demonstration scope | `docs/product/MBARARA_DEMONSTRATION.md` |
| Release 1 scope and sprints | `docs/product/MVP_SCOPE.md` |
| Stories and order | `docs/product/IMPLEMENTATION_BACKLOG.md` |
| Feature status | `docs/product/FEATURE_STATUS.md` |
| How we verify | `docs/product/ACCEPTANCE_CRITERIA.md` |
| Architecture | `docs/architecture/SYSTEM_ARCHITECTURE.md` |
| Database, as implemented | `docs/architecture/DATABASE_SCHEMA.md`, `packages/db/migrations/` |
| ODK Central integration | `docs/architecture/ODK_INTEGRATION.md` |
| Roles and permissions | `docs/product/USER_ROLES_AND_PERMISSIONS.md`, `packages/authz` |
| Privacy, suppression, real-data gates | `docs/security/DATA_GOVERNANCE.md` |
| Threats | `docs/security/THREAT_MODEL.md` |
| Environments, domains | `docs/deployment/DEPLOYMENT_PLAN.md` |

## Repository layout

```
apps/web/                 Astro 7 public website (static, vanilla CSS, docs/BRAND.md)
packages/config/          programme configuration: pillars, journey, packages, policies, branding
packages/design-tokens/   NCCI design tokens (CSS @theme)
packages/db/              SQL migrations (source of truth), runner, seed, DB tests (PGlite)
packages/authz/           roles, permissions, scope checks, separation of duties
packages/synthetic-data/  deterministic fictional demonstration data
infra/                    Keycloak realm as code, Docker Compose for local services
docs/                     product, architecture, security, deployment, decisions
```

`apps/platform` (Next.js) arrives in Sprint 1.

## Non-negotiable rules

1. **Four pillars, fixed names (SOT-01).**
   - I. Wellbeing & Mental Resilience
   - II. Decent Work & Social Protection
   - III. Socio-Economic Wellbeing & Security
   - IV. Professional Growth, Leadership & Innovation

   Code uses the codes `P1`–`P4`; names come only from `@ncci/config`. Never rename the pillars or add a fifth. Occupational safety and rest-cycle management are intervention areas within Pillar II. Digital systems are enablers, not pillars. Starting with Pillar I is **recommended** (configurable), not enforced.
2. **Synthetic data only.**
   - No real staff, facility or programme data in any environment.
   - Synthetic institutions are fictional ("Demo … A") and every synthetic row has `is_synthetic = true`. The UI shows a demonstration banner.
   - Real pilot candidates live only in the candidate register, which never holds statistics.
   - Never attach a figure to a real hospital.
3. **Real workforce data collection stays disabled.** The database refuses it unless gates G1–G10 are passed, the environment is production and the policy is enabled. Engineering approval is not authorisation to process personal data.
4. **No deployment, no external communications, no destructive infrastructure operations.** The one exception is the static public website, which Netlify deploys from `main` (D-35, `netlify.toml`). Anything merged to `main` goes live on the website. Do not deploy the platform or other services, change DNS or provision infrastructure. Do not send real email or messages without approval.
5. **Anonymity by construction.** In `assess` or `analytics`, never add a column, form field, log field or export field for:
   - name, phone, email, staff or national ID
   - exact age or date of birth, salary
   - IP address, device ID, GPS or ODK submitter

   Never log request bodies or answer values. No free-text survey items.
6. **Suppress at the source.**
   - The small-cell threshold is policy-driven: `agg-0.1-provisional`, minimum cell size 5, **provisional**. Never hardcode it.
   - Suppressed cells store no value, CI or n.
   - Only precomputed breakdowns, one dimension at a time.
   - Dashboards read `analytics`, never `assess`. The platform DB role has no access to `assess`.
7. **Scope every query.** Every data access goes through `@ncci/authz` and database RLS. Every new data route needs a cross-scope negative test.
8. **Oversight is separate from commerce.** Fees, packages, budget lines and the engagement pipeline are never visible to institution, client-group or oversight roles. Oversight is never linked to procurement or training purchases.
9. **No rankings.** Lists sort alphabetically by default. No league tables and no composite index (D-10).
10. **No invented methodology.** Do not invent clinical thresholds, pillar weights, cut-offs or interpretations. Scoring is a versioned TypeScript method (`sm-0.1-draft`) awaiting M&E review.
11. **Support information is shown to every respondent.** It is never conditional on a score. No clinical alerting or emergency-response mechanism.
12. **Branding and public claims.**
    - NCCI brand only.
    - No government branding, and NCCI is not presented as a government department.
    - Partner branding appears only when activated **and** a written authorisation is recorded.
    - Mark roles, sites and figures as "proposed", "pending confirmation" or "illustrative".
    - No prices on the public site. Fees are versioned configuration, not constants.
    - Delivery packages are configurable 2-, 3- and 5-day options. Do not hardcode the old 3/2/1 days by facility level.
    - Never use the word "pilot" on the website (D-39). Say "first phase", "initial implementation" or "phased".
13. **No third-party trackers, CDNs or remote fonts** on the website, survey or platform pages.

## Development

Requirements: **Node ≥ 22.23.4** (`.nvmrc`), which the patched Astro 7.4 needs. Docker is optional; tests use PGlite.

```
npm install
npm run typecheck              # TypeScript, all packages
npm test                       # all tests (config, authz, synthetic data, DB on PGlite, built site)
npm run build:web              # build the website to apps/web/dist
npm run build:web:npx-node     # same, on machines with older Node (runs node@22 via npx)
npm run dev:web                # website dev server
npm run db:seed:pglite -- --env local --reset   # local synthetic database in .data/
```

`npm run check` runs the type-check, the website build and the tests. The site test reads `apps/web/dist`, so build first.

To run the Astro dev server in the background from `apps/web`: `npx astro dev --background`. Manage it with `astro dev stop`, `astro dev status` and `astro dev logs`.

Conventions:

- Migrations are forward-only SQL in `packages/db/migrations/`. Never edit an applied migration; add a new one.
- **Website look and voice follow `docs/BRAND.md`** (D-36). Tokens live in `packages/design-tokens/tokens.css` (plain CSS custom properties). The site uses vanilla CSS in `apps/web/src/styles/` (no CSS framework), Lucide icons inlined at build time, and self-hosted Source Serif 4 and Source Sans 3. Reuse the components (`Button`, `Callout`, `StatusTag`, `PageHeader`, `PillarCircle`, `Icon`, `ImageSlot`, `PartnerBranding`) and check `/styleguide/` before adding new ones. Pillar pages are themed with `data-pillar="1..4"`; digital systems never use pillar colours. No inline scripts or styles (the CSP forbids them).
- After an implementation step, update `docs/product/FEATURE_STATUS.md`.

Astro documentation: https://docs.astro.build. Consult the routing, components, content collections, styling and internationalisation guides before related work.
