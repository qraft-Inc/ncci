# NCCI Digital Ecosystem — instructions for Claude

National Care for Caretakers Initiative (NCCI): a proposed programme to strengthen Uganda's health-workforce wellbeing, safety, welfare and professional growth. This repository holds the public website and (from Release 1) the platform for hospital engagement, the baseline assessment, dashboards and reports.

## Current phase

**Phase 0 (planning) is complete. Implementation has not been approved.** Do not write production application code until the programme lead approves the P0 decisions in `docs/decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md` (D-01, D-02, D-03, D-05, D-18, D-19, D-23). When a decision is approved, record it there (outcome, date, approver) before acting on it.

## Read first

| Topic | File |
|---|---|
| What we are building | `docs/product/PRD.md` |
| What is in and out of Release 1 | `docs/product/MVP_SCOPE.md` |
| Stories and order | `docs/product/IMPLEMENTATION_BACKLOG.md` |
| How we verify | `docs/product/ACCEPTANCE_CRITERIA.md` |
| Architecture, stack, repo layout | `docs/architecture/SYSTEM_ARCHITECTURE.md` |
| Tables, DB roles, integrity rules | `docs/architecture/DATABASE_SCHEMA.md` |
| Roles and permission matrix | `docs/product/USER_ROLES_AND_PERMISSIONS.md` |
| Privacy, suppression, retention, real-data gates | `docs/security/DATA_GOVERNANCE.md` |
| Threats and security requirements | `docs/security/THREAT_MODEL.md` |
| Environments and production gates | `docs/deployment/DEPLOYMENT_PLAN.md` |
| Decisions, assumptions, open questions | `docs/decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md` |

Programme source documents (concept note, baseline tool guide, agreement, fees) live outside the repo; the decisions register §1 lists them as S1–S11.

## Non-negotiable rules

1. **Four pillars, fixed.** P1 Wellbeing & Mental Resilience · P2 (display name pending D-01) · P3 Socio-Economic Wellbeing & Security · P4 Professional Growth, Leadership & Innovation. Code uses the stable codes `P1`–`P4`; names come from config (`src/lib/pillars.ts` today, `packages/config` after restructuring). Delivery order is P1 → P4 → P2 → P3, and P1 is always first. Never add a fifth pillar: digital systems and healthcare technology are enablers, not pillars.
2. **Synthetic data only.** No real staff, facility or programme data in any environment. Synthetic facilities use fictional names. Every synthetic row has `is_synthetic = true`, and the UI shows a synthetic banner.
3. **No deployment.** Do not deploy to production, change DNS or provision infrastructure. Staging (synthetic only) comes later, in Sprint 7.
4. **Anonymity by construction.** Never add a column, form field, log field or export field for name, phone, email, staff ID, exact age or date of birth, salary, IP address, device ID, GPS or ODK submitter in `assess` or `analytics`. Never log request bodies or answer values.
5. **Suppress at the source.** Any figure from fewer than 5 respondents is suppressed in the scoring job (value, CI and n are null), with secondary suppression. The UI enforces it again. Dashboards read `analytics` only, never `assess`.
6. **Scope every query.** Every data access goes through `packages/authz` with the user's role and facility or client-group scope. Every new data route needs a cross-scope negative test.
7. **Oversight is separate from commerce.** Fees, budget lines and the engagement pipeline are never visible to facility, client-group or oversight roles.
8. **No rankings.** Facility lists default to alphabetical order. No league tables and no composite index unless D-10 changes.
9. **Public claims are cautious.** Mark roles, sites and figures as "proposed", "pending confirmation" or "indicative". Do not imply government endorsement or use government branding (D-18). No prices on the public site.
10. **No third-party trackers or CDNs** on the survey or platform pages.

## Development

The public site is Astro 7 (static) with Tailwind 4. After the approved restructure (D-23) it moves to `apps/web/`, and the commands below run there.

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Design tokens (navy, teal, gold, ink, tint) are in `src/styles/global.css`. Reuse the existing components (`Button`, `Callout`, `StatusTag`) before adding new ones.

## Astro documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
