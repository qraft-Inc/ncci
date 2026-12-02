# MVP Scope — Release 1

| | |
|---|---|
| Status | **Proposed — for programme lead approval** |
| Date | 2 December 2026 |
| Related | [PRD](PRD.md) · [Backlog](IMPLEMENTATION_BACKLOG.md) · [Acceptance criteria](ACCEPTANCE_CRITERIA.md) · [Decisions](../decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md) |

## 1. Definition

Release 1 (R1) is a working, tested platform **running on synthetic data only**, in local and staging environments. It delivers the five priority capabilities:

1. Public website
2. Hospital engagement workflow
3. Baseline assessment tool
4. Institutional dashboard
5. Assessment report generation

"Done" for R1 means every R1 acceptance criterion passes on synthetic data in staging, and the programme lead has accepted a demonstration. **R1 done does not mean live.** Going live with real staff data is a separate, gated step (§5).

## 2. In scope

| Capability | Included in R1 | Requirement IDs |
|---|---|---|
| **Public website** | All pages in the current navigation; pillar pages from shared config; status labels on claims; contact and expression-of-interest forms posting to the platform; self-hosted fonts; WCAG 2.2 AA; "Republic of Uganda" removed pending authorisation (D-18) | WEB-01…07 |
| **Platform foundation** | Keycloak SSO with MFA; roles and facility/client-group scope; audit log; facility registry; reference configuration; synthetic data generator | PLT-01…06 |
| **Engagement workflow** | Pipeline stages with history; contacts; meetings; digitised readiness record; module commitment with the P1-first rule; fee lookup; draft Schedules A–D; agreement record; data-sharing gate; 30-day onboarding checklist; pipeline dashboard | ENG-01…09 |
| **Baseline tool** | Draft instrument `0.1.0-draft` in XLSForm (6 blocks); ODK Central (local/staging); self-complete link + QR; enumerator route; consent gate; closing-screen support contacts; facility profile form; waves and per-facility windows; hourly ingest with metadata stripping | ASM-01…12 |
| **Scoring and dashboards** | S2 scoring; primary and secondary suppression in stored data; facility dashboard; response tracker; programme view; client-group view; accessible charts with tables | DSH-01…09 |
| **Reports and exports** | Baseline PDF from one template; Draft → Reviewed → Released; watermark; audited downloads; de-identified CSV/XLSX + codebook | RPT-01…06 |
| **Engineering** | Monorepo; CI (lint, type-check, unit, e2e, accessibility, grants test, forbidden-fields test); Docker Compose for local and staging; runbooks for adding a facility and opening a round | — |

## 3. Out of scope for R1 (designed for, built later)

| Item | Why deferred | Planned | Foundation hook already in R1 |
|---|---|---|---|
| Action register, quarterly scorecard | Needs the baseline first; S7 says priorities are set after the baseline | R2 | Facility IDs, waves, weakest items, outbox |
| Midline / endline comparison views | No second round exists until R2 | R2 | Wave types include midline and endline |
| Leadership interview; readiness evidence uploads | Instrument not designed (D-28) | R2 | `instrument_kind` |
| Oversight (SHHMU/MoH) view | Governance question Q-06 | R2 | Role defined, disabled |
| Knowledge Hub editorial workflow / headless CMS | Static content suffices for launch (D-21) | R3 | Astro content collections, Keycloak |
| Support Directory listings, vetting, concern reporting | Needs a vetting policy and moderation staff | R3 | Intake pattern |
| Learning Academy (Moodle) | Separate product; content not ready | R4 | Keycloak OIDC, facility registry |
| Hospital KPIs, patient experience, technology-readiness workstream | Definitions and data access not agreed (Q-09) | R5 | Facility registry, outbox |
| Invoicing and payments | Belongs in the contracting entity's finance system (D-08) | Not planned | — |
| Luganda translation | Only if the pilot shows a need (A-06) | As needed | Language-independent item codes |
| Individual tracking codes | Off by default (D-13) | Only if approved | — |
| Composite overall index | Not validated (D-10) | After pilot, if validated | Pillar indices |
| n8n / external integrations | No consumer yet | R5 | `core.outbox` |
| Production deployment and real data | Governance gates (DATA_GOVERNANCE §9) | After R1 acceptance + gates | Deployment plan |

## 4. Implementation sequence

Two-week sprints. Estimates assume **one full-stack developer plus part-time design and M&E input**. With two developers, about 30% shorter (the public site and engagement tracks run in parallel).

| Sprint | Weeks | Focus | Key outputs | Blocked by |
|---|---|---|---|---|
| 0 | 1–2 | Foundations | Monorepo restructure; CI; Docker Compose (Postgres, Keycloak, MinIO, ODK Central); `packages/config` with pillars; ADRs | D-01, D-02, D-03, D-05, D-23 |
| 1 | 3–4 | Data and identity | DB schema + migrations + DB roles + RLS; synthetic data generator; Keycloak realm; authz package; audit log; facility registry UI | D-19 |
| 2 | 5–6 | Public website + engagement (part 1) | All public pages; forms → intake API; pipeline stages, contacts, meetings | D-18, D-20, D-21 |
| 3 | 7–8 | Engagement (part 2) + instrument | Readiness record, module commitments, fee lookup, Schedules A–D, agreement, gate, onboarding checklist, pipeline dashboard; draft XLSForm with item metadata import | D-08, D-17, D-26 |
| 4 | 9–10 | Collection + ingest | Waves and windows; links and QR; ODK form deployment; enumerator setup; hourly sync with metadata stripping; facility profile; response tracker | D-12, D-27 (staging: off) |
| 5 | 11–12 | Scoring + dashboards | Scoring package with hand-calc fixtures; suppression; facility, programme and group views | D-10, D-11 |
| 6 | 13–14 | Reports + exports | Print route; Playwright PDF; watermark; release workflow; de-identified export + codebook | D-22 |
| 7 | 15–16 | Hardening + UAT | Security review; accessibility audit; low-bandwidth tests; privacy review of schema and exports; staging deployment on synthetic data; runbooks; demo | — |

**Parallel non-engineering track (programme team), needed before real data:** instrument sign-off (D-09) → cognitive testing with 10–15 health workers at a non-pilot facility → one-facility pilot round → freeze v1.0.0 → train focal persons and enumerators. S2 estimates about 10 weeks from instrument sign-off to the first baseline. Cognitive testing and the pilot round involve real people and real data, so DATA_GOVERNANCE §9 gates G1–G10 apply to them too.

## 5. From R1 to first real baseline (not part of this approval)

1. R1 accepted on synthetic data.
2. Governance gates G1–G10 complete (DATA_GOVERNANCE §9).
3. Production environment created per DEPLOYMENT_PLAN §6, with the programme lead's written approval.
4. Instrument v1.0.0 published; synthetic data absent from production (asserted).
5. Pilot round at one facility; then baseline in batches.

## 6. Delivery risks

| # | Risk | L | I | Mitigation |
|---|---|---|---|---|
| 1 | Decisions D-01 to D-05 and D-23 not taken quickly, so Sprint 0 slips | M | H | This review; each decision has a recommendation. |
| 2 | Instrument sign-off late (D-09) | H | M | Build on the draft; switching versions is a data change, not code. |
| 3 | ODK Central integration effort is underestimated (encryption, OData paging, Web Forms vs Enketo) | M | M | Spike in Sprint 0; the CSV import adapter is a fallback for synthetic testing. |
| 4 | Suppression logic subtle and easy to get wrong | M | H | Pure-function package; property-based tests; independent review by the M&E lead. |
| 5 | Single developer: key-person risk | M | H | Docs, ADRs, runbooks, CI; keep the stack conventional. |
| 6 | Hosting and legal decisions delay go-live (D-06, D-14, D-15, D-16) | H | M (to R1: none) | They gate real data only; start the legal track now. |
| 7 | Scope creep from later modules (LMS, directory) | M | M | Hold to §3; changes go through this document. |
| 8 | Conflicting source documents (pillar names, delivery model) cause rework | M | M | All names and models are configuration (D-01, D-17). |
| 9 | Public-site claims read as government endorsement | L | H | D-18; status labels; editorial review before staging. |
| 10 | Low response rates make many cells suppressed, so reports look empty | M | M | The report explains suppression; focus on facility-level indices; tracker supports reminders. |
