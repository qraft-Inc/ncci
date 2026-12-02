# Assumptions, Open Questions and Decisions Requiring Approval

| | |
|---|---|
| Status | **Draft v0.1 — for programme lead review** |
| Date | 2 December 2026 |
| Phase | Phase 0 (planning). No production code, no deployment, synthetic data only. |
| Related | [PRD](../product/PRD.md) · [MVP scope](../product/MVP_SCOPE.md) · [Architecture](../architecture/SYSTEM_ARCHITECTURE.md) |

This register is the single place where decisions, assumptions and open questions are tracked. Other documents cite items by ID (`D-xx`, `A-xx`, `Q-xx`). When a decision is made, record the outcome, date and approver here and do not delete the row.

## 1. Source documents reviewed

| Ref | Document | Date | Used for |
|---|---|---|---|
| S1 | NCCI Master Concept Note (Final) | Dec 2026 | Pillars, digital ecosystem, governance, data governance, roadmap — **treated as the highest-authority programme source** |
| S2 | NCCI Baseline Tool — Developer Guide | 6 Nov 2026 | Baseline instrument, data model, scoring, suppression, roles, stack, acceptance criteria |
| S3 | NCCI Annual Participation Agreement v3 | Oct 2026 | Engagement lifecycle, modules, scorecard, confidentiality, data protection, schedules A–D |
| S4 | NCCI Programme Fees Sheet v3 | Oct 2026 | Fee configuration by level and module count |
| S5 | NCCI Hospital Executive Brief v2 | Oct 2026 | Engagement steps, staff protection commitments |
| S6 | NCCI Hospital Introduction Letter (HMU) v4 | Oct 2026 | Invitation stage, independence concern, addressing rules |
| S7 | NCCI Readiness and Budget Workbook v1 — Guide | Sep 2026 | Readiness stage data (Profile, Readiness, Cohorts, Modules, Budget, Team) |
| S8 | Pillar 1–4 Module documents (P1 v6, P2 v5, P3 v5, P4 v4) | Oct 2026 | Module deliverables, Integrated Baseline |
| S9 | NCCI Programme Concept Note v4; Pilot Portfolio Concept Note | Sep–Oct 2026 | Pilot portfolio (11 facilities, 5 levels) |
| S10 | Existing repository (Astro 7 static site) | — | Public-site baseline, pillar config, design tokens |
| S11 | Earlier prototype `FOWF/care-economy` (Next.js, Google Sheets) | — | Prior art only; not reused as a foundation (see D-02) |

No file titled "NCCI Digital Ecosystem Master Development Brief" was found. The Phase 0 instruction from the programme lead is treated as that brief. **Q-01** asks for the full brief if it exists.

## 2. Decisions requiring approval before implementation

Priority: **P0** blocks the start of Release 1 engineering. **P1** blocks a specific epic (named). **P2** blocks real-data collection or production only (not synthetic-data build).

| ID | Decision | Options | Recommendation | Priority / blocks | Approver |
|---|---|---|---|---|---|
| **D-01** | Official name of Pillar II | (a) "Decent Work & Social Protection" — S1 Final concept note. (b) "Protection & Sustainable Work" — S2, S3, S4, S8, current website. | (a) as display name, since S1 is the latest final document; all software uses stable codes `P1`–`P4` so names are configuration. The agreement, fee sheet and P2 module documents then need re-issuing for consistency. | P0 — website copy, instrument block labels, reports | Programme lead |
| **D-02** | Platform technology foundation | (a) Keep Astro for the public site; add a Next.js (TypeScript) platform app for engagement, dashboards, reports, in one npm-workspaces monorepo. (b) Astro SSR for everything. (c) Build on the earlier `care-economy` Next.js + Google Sheets prototype. | (a). The public site stays static and fast on low bandwidth; the platform follows S2's recommended stack. (c) is rejected: Google Sheets cannot enforce per-facility scoping, suppression or audit. | P0 | Programme lead |
| **D-03** | Survey data collection engine | (a) Self-hosted ODK Central + ODK Web Forms/Enketo + ODK Collect (S2 option A). (b) KoboToolbox hosted. (c) Custom offline PWA. | (a), as S2 recommends. Offline sync, form versioning and on-device encryption are the riskiest parts to build. Ingestion is behind an adapter so (b) or CSV import stay possible. | P0 | Programme lead |
| **D-04** | Language for sync and scoring jobs | (a) TypeScript worker in the monorepo, calling the ODK Central REST/OData API. (b) Python 3.12 + pyodk + pandas (S2). | (a). One language, shared types and one test suite with the dashboards. The scoring spec is small and is verified against hand calculations either way. Deviates from S2. | P1 — Epic E6 | Programme lead / M&E lead |
| **D-05** | Identity provider | (a) Keycloak (self-hosted OIDC, TOTP MFA, roles/groups). (b) Auth.js inside the platform app. | (a). It becomes the single sign-on for the platform, a later Moodle LMS and a CMS, so later modules plug in without rebuilding auth. (b) is lighter but would be replaced when the LMS arrives. | P0 | Programme lead |
| **D-06** | Hosting location and data residency | (a) Contabo VPS, Germany/EU (S2) — a cross-border transfer under the DPPA 2019. (b) A Uganda-based provider or government data centre. (c) Another region with an adequacy argument. | Build and stage on synthetic data anywhere (no personal data). Choose the production location only after legal advice, KCCA/MoH acceptance and the DPIA. Do not commit now. | P2 — production and real data | Programme lead + legal |
| **D-07** | Domain | (a) `nccipartners.com` with `assess.`, `learn.`, `admin.` subdomains (S1). (b) `ncci-uganda.org` (current `astro.config.mjs`). | (a), per S1. Proposed map: `nccipartners.com` (public), `assess.` (platform: facility users), `admin.` (platform: NCCI users, same app), `forms.` (ODK Central), `id.` (Keycloak), `learn.` (reserved for LMS). Confirm domain ownership. | P1 — E9 deployment config | Programme lead |
| **D-08** | Commercial data in the engagement workflow | (a) Track stages, module commitments, budget lines and the fee schedule as reference data. No invoicing. Commercial data is hidden from oversight users. (b) Include invoicing and payments. (c) Track stages only. | (a). Matches S1's separation of oversight from commercial delivery. Invoicing belongs in the contracting entity's finance system. | P1 — Epic E4 | Programme lead |
| **D-09** | Baseline instrument content | The final items need sign-off by the M&E lead and pillar experts (S2 §3). | Build R1 against a clearly labelled **draft instrument `0.1.0-draft`** using S2's proposed scales. Swap in the signed-off instrument `1.0.0` before any real collection. Confirm licences: WHO-5, Copenhagen Burnout Inventory, CFPB short form, and the ILO/ICN/WHO/PSI workplace-violence questionnaire. | P1 — E5 (draft OK); P2 — real data | M&E lead + pillar experts |
| **D-10** | Composite index | (a) Four pillar indices only. (b) Also a weighted overall index (the earlier prototype's "HWRI"). | (a). S1 forbids unvalidated facility rankings. A composite needs validated weights. Revisit after the pilot. | P1 — E6, E7 | M&E lead |
| **D-11** | Disclosure control parameters | Threshold n<5 (S2). Secondary suppression. What the response tracker shows. | n<5 suppressed. **Secondary suppression**: if any cell in a breakdown is suppressed, suppress more cells until the suppressed total is ≥5 and ≥2 cells are hidden (generalises S2's complement rule). Response tracker shows counts per department, refreshed hourly, never scores. Departments with fewer than 5 staff are merged into "Other". | P1 — E6 | M&E lead + DPO |
| **D-12** | Distress safeguard behaviour | (a) Show support contacts to **every** respondent on the closing screen, with no computed flag. (b) Compute WHO-5 on the device and show contacts only when the score is low (S2). | (a). An ODK `calculate` field is saved in the submission, so (b) would store a distress flag unless it is stripped on ingest. (a) stores nothing and supports everyone. If (b) is chosen, the field must be dropped at ingest and tested. | P1 — E5 | Pillar 1 lead + M&E lead |
| **D-13** | Tracking individuals over time | Off (S2 default) or an optional hashed self-generated code. | Off for v1. Facility-level repeated cross-sections only. | P1 — E5 | M&E lead |
| **D-14** | Retention of raw submissions | S2 leaves it open. | Proposal for legal review: raw answers kept for the programme period + 12 months, then deleted. Aggregate scores kept indefinitely. ODK Central's copy is deleted on the same schedule. | P2 | Programme lead + legal |
| **D-15** | Data controller / processor roles and PDPO registration | S2 suggests the lead consortium member and the M&E member. | Needs a written determination: who is controller for survey data (NCCI contracting entity vs the facility), and who is processor (hosting, M&E partner). | P2 | Programme lead + legal |
| **D-16** | Research use and ethics | If results will be published as research: REC approval + UNCST registration before collection (S1, S2, S3 cl. 13). | Decide before baseline. The platform supports either; consent text differs. | P2 | Programme lead |
| **D-17** | Delivery package model | (a) Days set by level: 3 (NRH/RRH), 2 (GH), 1 (HC IV/III) — S3, S4, S5, S8. (b) Flexible 2/3/5-day packages — S1. | Store as configuration per facility level, defaulting to (a), the contractual model. Needs confirmation because S1 says otherwise. | P1 — E4 | Programme lead |
| **D-18** | Government names and branding on the public site | The current header shows "Republic of Uganda · Health Workforce Strengthening". S1 says use of government branding is subject to authorisation. | Remove "Republic of Uganda" from the header and metadata until written authorisation exists. Keep factual, clearly "proposed" references to SHHMU/MoH. | P0 — public site | Programme lead |
| **D-19** | Facility names in synthetic data | (a) Fictional facilities (e.g. "Demo Regional Referral Hospital A"). (b) Real candidate pilot facilities with synthetic numbers. | (a). Screenshots of synthetic scores against real hospital names could be mistaken for findings. Real candidate names appear only in the public-site portfolio text, marked "proposed". | P0 | Programme lead |
| **D-20** | Support Directory and public forms in R1 | The site navigation already links Directory, "Apply to be listed" and "Report a concern". Forms need a backend. | R1: directory pages explain the directory and state that it is "in preparation". The contact and expression-of-interest forms post to the platform API (stored, rate-limited, no tracking). Directory listings, vetting and concern-handling are R3. | P1 — E2 | Programme lead |
| **D-21** | Public content management | (a) Astro content collections (Markdown in Git) for R1; headless CMS later. (b) WordPress/headless CMS now (S1). | (a). The Knowledge Hub editorial workflow (S1 §11) is R3, when non-developer editors and approval stages are needed. | P1 — E2 | Programme lead |
| **D-22** | Report "recommended module focus" rule | S2 lists it in the report. Pillar 1 is always the first module (S3 cl. 4.2). | The report lists the weakest pillar(s) and the five weakest items as *focus areas within the module sequence*, never as a change to Pillar 1 coming first. The wording template needs M&E sign-off. | P1 — E8 | M&E lead |
| **D-23** | Repository restructure | Move the existing Astro site to `apps/web/`; add `apps/platform/`, `packages/*`. | Approve before Sprint 0. It is a file move with no content changes; git history is preserved. | P0 | Programme lead |
| **D-24** | Ownership and maintenance after handover | NCCI, the lead consortium member or the M&E partner (S2). | Needed before production. It affects who holds admin and break-glass credentials. | P2 | Programme lead |
| **D-25** | Facility levels and clients in scope | Fees (S4) price NRH, RRH, GH and HC IV only. HC III is in the pilot but not priced. S2 adds HC II and clinic, and a KCCA contract of 8 health centres. | Support all levels in the data model. Include client groups (e.g. KCCA) in R1 for the group view. Ask for HC III / HC II pricing (Q-05). | P1 — E3, E4 | Programme lead |
| **D-26** | Readiness & Budget Workbook | (a) Digitise its sheets (Profile, Readiness, Cohorts, Modules, Team; Budget limited to fee and budget lines) inside the engagement workflow. (b) Keep it in Excel; upload the file. | (a) for the structured parts, so Schedules A–D can be generated. NCCI's internal costing is never stored in hospital-visible records (S7). | P1 — E4 | Programme lead |
| **D-27** | ODK form encryption | On: each submission is encrypted on the device; the sync job needs the private key. Off: rely on TLS + disk encryption. | On for production; the key is held only by the worker's secret store. Synthetic/staging can run unencrypted. | P2 | M&E lead + DPO |
| **D-28** | Additional assessment instruments | S1 names three instruments: workforce questionnaire, institutional readiness checklist with documentary evidence, and leadership interview. S2 builds the questionnaire + facility profile. | R1: questionnaire + facility profile (S2) + readiness checklist (in the engagement workflow, no evidence uploads). The leadership interview and evidence uploads go in R2. | P1 — E5 | M&E lead |

## 3. Assumptions

| ID | Assumption | If wrong |
|---|---|---|
| A-01 | S1 (Final, Dec 2026) overrides earlier documents where they conflict, except contractual terms in S3/S4, which stay authoritative for engagement until re-issued. | Re-check D-01, D-17. |
| A-02 | The four pillars are fixed: P1 Wellbeing & Mental Resilience; P2 (name per D-01); P3 Socio-Economic Wellbeing & Security; P4 Professional Growth, Leadership & Innovation. Standard delivery order P1 → P4 → P2 → P3, with P1 always first. | Pillar config changes only (codes are stable). |
| A-03 | The three digital systems (Monitoring & Assessment, Learning Academy, Knowledge Hub) are enablers, not pillars. Healthcare technology is a cross-cutting workstream, not a fifth pillar (S1). | — |
| A-04 | No respondent is ever identifiable to any role, including NCCI admins (S2 §2). | Fundamental redesign. |
| A-05 | Census, not sample: every in-scope staff member is invited (S2 §5). Response-rate denominators come from staff in post per department in the facility profile. | Scoring weights would be needed. |
| A-06 | English only for R1. A Luganda translation only if the pilot shows a need, using the same item codes. | Adds a translation workflow. |
| A-07 | Users have mid-range Android phones; connectivity is intermittent; facility leaders use laptops or phones on 3G/4G. | Performance budgets change. |
| A-08 | All development, testing and demos use synthetic data generated by the project's seed scripts. No real staff, facility or programme data is loaded into any environment during Phase 0 or R1 build. | — |
| A-09 | Nothing is deployed to a production domain until the production gates in [DEPLOYMENT_PLAN](../deployment/DEPLOYMENT_PLAN.md) §6 pass and the programme lead approves in writing. | — |
| A-10 | The platform does not replace HMIS, iHRIS, payroll or clinical systems, and holds no patient data (S1, S2). | — |
| A-11 | The NCCI technical team (engagement officers) enters engagement data; hospitals do not self-register for engagement in R1. | Adds a facility self-service intake. |
| A-12 | Invitation letters are issued by SHHMU on its own letterhead. The platform records the reference and date; it never generates or sends letters in SHHMU's name (S6). | — |

## 4. Open questions

| ID | Question | For | Needed by |
|---|---|---|---|
| Q-01 | Is there a separate "NCCI Digital Ecosystem Master Development Brief" with phases beyond Phase 0? If so, please share it. | Programme lead | Before Sprint 0 |
| Q-02 | Who is the M&E lead who signs off the instrument and scoring (S2 names an "NCCI M&E lead")? | Programme lead | Sprint 3 |
| Q-03 | Is the KCCA 8-health-centre contract in scope for this platform's first release, or only the 11-facility pilot? | Programme lead | Sprint 1 |
| Q-04 | Which entity is the "contracting entity" in S3, and does it own the platform and domain? | Programme lead | Before production |
| Q-05 | What are the fees for HC III (and HC II/clinic, if applicable)? | Programme lead | Sprint 2 |
| Q-06 | Does the SHHMU independence question (S6 "governance point to resolve") change which oversight views SHHMU receives? | Programme lead / SHHMU | Before oversight role is enabled |
| Q-07 | Is there a national helpline and a facility counsellor list for the closing-screen support contacts? | Pillar 1 lead | Before real collection |
| Q-08 | Should the 30-day onboarding sprint (S1 §13) be tracked as checklist tasks inside the engagement workflow? (Assumed yes, as a simple checklist.) | Programme lead | Sprint 2 |
| Q-09 | Which hospital KPIs (absenteeism, retention, patient experience) are in scope for the dashboard, and when? (Assumed R2 or later.) | M&E lead | R2 planning |
| Q-10 | Who maintains the public site content after launch: developers via Git, or a communications officer (affects D-21 timing)? | Programme lead | R1 end |
