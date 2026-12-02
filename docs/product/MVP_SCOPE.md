# MVP Scope — Release 1 (Foundation, Engagement and Baseline)

| | |
|---|---|
| Status | **v0.2 — revised after Phase 0 approval (2 December 2026)** |
| Related | [PRD](PRD.md) · [Mbarara demo](MBARARA_DEMONSTRATION.md) · [Backlog](IMPLEMENTATION_BACKLOG.md) · [Acceptance](ACCEPTANCE_CRITERIA.md) · [Feature status](FEATURE_STATUS.md) |

## 1. Definition

R1 is a working, tested platform **on synthetic data**, in local, CI and (if approved) staging environments. It delivers: the public website; shared authentication; the institution registry and candidate register; the engagement pipeline; the readiness assessment; baseline collection with ODK integration; the scoring engine; institutional dashboards; assessment reports; and lightweight recommendation and action registers.

R1 "done" means every R1 acceptance criterion passes and the programme lead accepts a demonstration. **It does not authorise production or real data** (SOT-14).

Milestone **M0 (Mbarara, 14 December 2026)** is a subset of R1 delivered early as a working vertical slice. Some parts are previews (e.g. the questionnaire preview instead of live ODK).

## 2. In scope (R1)

| Capability | Included | Req IDs |
|---|---|---|
| Public website | All pages; config-driven pillars, systems, packages; status labels; EOI and contact forms; Knowledge Hub and Learning Academy previews; self-hosted fonts; `nccipartners.com`; partner branding off | WEB-01…06 |
| Shared administration | Keycloak SSO + MFA; RBAC + scope; audit; institution registry; candidate register; versioned configuration; synthetic data; governance-gate register | PLT-01…08 |
| Engagement pipeline | Configurable stages (SOT-08); contacts; meetings; participation-approval record; package selection; indicative fee from an explicitly selected fee version; data-sharing gate; onboarding checklist; pipeline dashboard | ENG-01…08 |
| Readiness assessment | Configurable checklist; status per item; summary by pillar and area | RDY-01…04 |
| Baseline + ODK | Draft instrument; ODK Central (local/staging); token links and QR; enumerators; ingest allow-list; support information for all; facility profile; waves; sync; quality review | ASM-01…10 |
| Scoring | Method `sm-0.1`; aggregation policy `agg-0.1-provisional`; versions stamped; `METHOD.md`; hand-calc fixtures | SCR-01…04 |
| Dashboards | Facility, response tracker, programme, client group | DSH-01…05 |
| Reports | Institutional assessment report PDF; release workflow; de-identified export | RPT-01…03 |
| Recommendations and actions | Lightweight registers linked to findings | IMP-01…04 |
| Engineering | Monorepo; CI; PGlite DB tests; Docker Compose; runbooks; feature status register | — |

## 3. Out of R1 (later releases; foundation hooks in place)

| Item | Release | Hook already in R1 |
|---|---|---|
| Headless CMS, editorial workflow, hospital profiles, media, publications, impact stories | R2 | Astro content collections; Keycloak; `core.outbox` |
| Moodle, course categories, shells, cohorts, enrolment, completion sync | R3 | Keycloak OIDC; institution IDs; pillar codes |
| Comprehensive action plans, intervention catalogue, budgets, training schedules, cohorts, quarterly reviews, evidence files | R4 | `improve.*` registers; delivery packages; fee versions |
| Oversight dashboards, cross-institution monitoring, midline/endline comparison views, indicators, KPIs, national reporting, n8n | R5 | `oversight_viewer` role (disabled); wave types; outbox |
| Invoicing | Not planned | — |
| Composite index, clinical thresholds | Only if M&E approves a validated method | Method versioning |

## 4. Implementation sequence

| Sprint | Dates (2026) | Focus | Key outputs |
|---|---|---|---|
| **0** | 2–4 Dec | Foundation | Baseline tag; monorepo; `apps/web` migration; `packages/config` (SOT); design tokens; DB schema + migrations + roles + RLS; authz; synthetic data; CI; website fixes (pillar II, branding, domain, fonts) |
| **1 — M0 demo sprint** | 7–14 Dec | Mbarara vertical slice | Next.js platform shell; demo-mode sign-in (if D-30); Keycloak realm as code; website pages + EOI; intake → pipeline; readiness checklist; dashboard; report print view; recommendation and action registers; questionnaire preview; Hub and Academy previews |
| 2 | 4–15 Jan 2027 | Collection | Draft XLSForm + linter; ODK Central compose; token links and QR; ingest allow-list; facility profile; waves; governance-gate enforcement |
| 3 | 18–29 Jan | Scoring | `packages/scoring` + `METHOD.md`; aggregation policy engine; property tests; scoring job; response tracker |
| 4 | 1–12 Feb | Dashboards + reports | Production-grade dashboards; Playwright PDF; release workflow; de-identified export |
| 5 | 15–26 Feb | Engagement completeness | Configurable stage admin; package and fee-version admin; onboarding checklist; pipeline analytics |
| 6 | 1–12 Mar | Hardening + UAT | Security review; accessibility audit; low-bandwidth tests; privacy review; staging (synthetic, if approved); runbooks; R1 acceptance |

Dates after M0 assume the holiday break from 19 December to 3 January. R2 (CMS evaluation) can start in parallel with Sprint 5.

**Parallel programme track (before any real data):** instrument sign-off (D-09) → cognitive testing → one-facility pilot round → v1.0.0 → training. Governance gates G1–G10 apply to the cognitive testing and pilot round too.

## 5. Delivery risks

| # | Risk | L | I | Mitigation |
|---|---|---|---|---|
| 1 | M0 date (14 Dec) is tight | H | M | A prioritised vertical slice with a defined minimum (MBARARA_DEMONSTRATION §3); previews instead of live ODK |
| 2 | Pressure to show "real" Mbarara data | M | H | Ground rules; fictional demo hospital; no collection |
| 3 | Instrument and method not signed off | H | M | Draft labels; config-driven swap |
| 4 | ODK integration complexity | M | M | CSV adapter; ODK spike in Sprint 2 |
| 5 | Disclosure-control subtleties | M | H | Policy engine as pure functions; property-based tests; M&E review |
| 6 | Single developer | M | H | ADRs, runbooks, CI, feature status register |
| 7 | Governance decisions delay go-live | H | M (R1: none) | Legal track starts now |
| 8 | Older documents contradict the software | M | M | Source-of-truth register; reconciliation is separate |
| 9 | No Docker on the dev machine | M | L | PGlite for DB tests; Compose verified where Docker exists |
