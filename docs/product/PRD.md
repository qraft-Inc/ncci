# Product Requirements Document — NCCI Digital Ecosystem

| | |
|---|---|
| Status | **Draft v0.1 — for programme lead review** |
| Date | 2 December 2026 |
| Scope of this version | Whole ecosystem at outline level; Release 1 (MVP) in detail |
| Related | [MVP scope](MVP_SCOPE.md) · [Roles](USER_ROLES_AND_PERMISSIONS.md) · [Journeys](USER_JOURNEYS.md) · [Acceptance criteria](ACCEPTANCE_CRITERIA.md) · [Decisions](../decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md) |

## 1. Context

The National Care for Caretakers Initiative (NCCI) is a proposed five-year programme to strengthen the wellbeing, safety, welfare and professional development of Uganda's health workforce. It starts with a pilot of 11 facilities across five levels of the health system (S1, S9). It combines **four operational pillars** with **three digital enabling systems** (S1 §8).

### 1.1 The four pillars (preserved — do not add, merge or renumber)

| Code | Pillar | Standard quarter |
|---|---|---|
| `P1` | I. Wellbeing & Mental Resilience | Q1 (always first) |
| `P4` | IV. Professional Growth, Leadership & Innovation | Q2 |
| `P2` | II. Decent Work & Social Protection *(name pending D-01; previously "Protection & Sustainable Work")* | Q3 |
| `P3` | III. Socio-Economic Wellbeing & Security | Q4 |

Software uses the stable codes `P1`–`P4`. Display names, short names and descriptions are configuration. Numbering (I–IV) and delivery order (P1 → P4 → P2 → P3) are different orderings; both are kept. Healthcare technology and digital health is a **cross-cutting workstream**, not a fifth pillar (S1 §10).

### 1.2 The three digital systems (S1 §8)

| System | Function | Product surface |
|---|---|---|
| Health Workforce Monitoring & Assessment System | Baseline, follow-up, action tracking, dashboards | `assess.` / `admin.` platform app + ODK Central |
| NCCI Learning Academy (LMS) | Courses, cohorts, assessments, assignments | `learn.` — Moodle, later release |
| Knowledge & Documentation Hub (CMS) | Public information, approved evidence, resources | Public website `nccipartners.com`; editorial workflow in a later release |

## 2. Problem

Workforce support is split across HR, occupational health, welfare, training and supervision. Facilities find problems but have no common baseline, action plan, owner or follow-up (S1 §2). For NCCI, this means:

1. Facilities need a trustworthy, anonymous way to measure their workforce on all four pillars, and to see the result quickly.
2. The NCCI team needs one place to manage each facility's journey from invitation to signed agreement to baseline, without spreadsheets passed around by email.
3. Funders, oversight bodies and the public need credible, disclosure-safe information, never individual answers.

## 3. Goals and non-goals

### 3.1 Goals for Release 1 (MVP)

| # | Goal | Measure of success (synthetic-data UAT) |
|---|---|---|
| G1 | A public website that explains NCCI, the four pillars and how facilities take part. | All nav routes resolve; WCAG 2.2 AA; under 200 KB transferred for the home page on first load, excluding fonts. |
| G2 | A hospital engagement workflow that tracks every candidate facility from identification to signed agreement and baseline. | Every S1 §13 conversion stage is recorded with dates, owner and non-participation reasons; Schedules A–D are generated from readiness data. |
| G3 | A baseline assessment tool: anonymous, offline-capable staff survey + facility profile. | All S2 v1 acceptance criteria pass on synthetic data (see ACCEPTANCE_CRITERIA §5). |
| G4 | An institutional dashboard for each facility, with programme and client-group views. | Pillar indices, response rate, weakest items, suppressed breakdowns; role scoping verified. |
| G5 | Assessment report generation: a baseline PDF per facility and round, plus a de-identified analyst export. | PDF produced within 48 hours of window close (in practice, minutes); figures match the dashboard. |
| G6 | A foundation that later modules plug into (LMS, Knowledge Hub, action register, follow-up rounds) without rework. | Each later module maps to existing facility IDs, identity provider and audit log (see SYSTEM_ARCHITECTURE §7). |

### 3.2 Non-goals (all releases unless stated)

- Identifying individual respondents, by any role. Tracking individuals over time (D-13).
- Payroll, HR (iHRIS), HMIS or clinical integration; patient data (A-10).
- Diagnosis, clinical screening, fitness-to-practise assessment, or regulated financial advice (S1 §4, §6; S5).
- Facility rankings or league tables (S1 §9). A composite index is not built in R1 (D-10).
- Invoicing and payments (D-08).
- Generating or sending letters in the name of SHHMU or any government body (A-12).

## 4. Users

Summarised; the full matrix is in [USER_ROLES_AND_PERMISSIONS.md](USER_ROLES_AND_PERMISSIONS.md).

| Persona | Needs | Release |
|---|---|---|
| Public visitor (hospital leader, partner, health worker, journalist) | Understand NCCI, the pillars and how to take part; contact the team | R1 |
| Staff respondent | Answer quickly, anonymously, on their own phone or with help; get support contacts | R1 |
| Enumerator | Collect assisted interviews offline on a tablet | R1 |
| Facility focal person | Set up the facility profile; watch response rates; share survey links and QR posters | R1 |
| Facility leadership (executive sponsor, medical superintendent, in-charge) | See the facility's results and baseline report | R1 |
| Client group viewer (e.g. KCCA health directorate) | See results across its own facilities | R1 |
| NCCI engagement officer | Manage the pipeline, readiness, agreement and onboarding | R1 |
| NCCI M&E analyst | Run scoring, check quality, produce reports, export de-identified data | R1 |
| NCCI programme admin (M&E lead) | Configure facilities, rounds, instrument versions and users | R1 |
| Oversight viewer (SHHMU, MoH) | See approved aggregate indicators and implementation status only | R2 (role defined in R1, disabled pending Q-06) |
| Learner, facilitator, LMS admin | Courses and cohorts | R4 |
| Hub editor, reviewer | Publish approved evidence | R3 |

## 5. Functional requirements — Release 1

Requirement IDs are referenced by the [backlog](IMPLEMENTATION_BACKLOG.md) and [acceptance criteria](ACCEPTANCE_CRITERIA.md).

### 5.1 Public website (`WEB`)

| ID | Requirement |
|---|---|
| WEB-01 | Pages for every route in the current navigation (`src/lib/nav.ts`): Home, About (incl. problem, governance, pilot portfolio), The Four Pillars, one page per pillar, How It Works, For Facilities, Support Directory (information only, D-20), Beyond Training, Resources, Contact. |
| WEB-02 | Pillar content comes from one shared pillar configuration (codes P1–P4), so names update in one place (D-01). |
| WEB-03 | All programme claims carry status labels: "proposed", "pending confirmation", "indicative". Nothing implies government endorsement or approved funding (S1 cover note; D-18). |
| WEB-04 | Contact form and facility expression-of-interest form, posting to the platform API (D-20). Spam protection without third-party trackers. A clear privacy notice. |
| WEB-05 | A "Sign in" link to the platform. The public site itself has no authenticated content. |
| WEB-06 | Static build, no client-side JavaScript required for reading; mobile-first; WCAG 2.2 AA. |
| WEB-07 | A clear statement that NCCI does not diagnose, treat or give regulated advice (existing footer text is kept). |

### 5.2 Platform foundation (`PLT`)

| ID | Requirement |
|---|---|
| PLT-01 | Single sign-on via the identity provider (D-05); TOTP MFA required for NCCI admin, analyst and engagement roles. |
| PLT-02 | Role-based access with **facility scope**: every authorised read and write is checked against the user's role and facility or client-group scope, on the server. |
| PLT-03 | Audit log of sign-ins, permission changes, every raw-data read, every export and report download. Append-only. |
| PLT-04 | Facility registry: facility, level, owner (MoH, KCCA, district, other), district/region, client group, departments, status, candidate or confirmed. |
| PLT-05 | Reference configuration: pillars, facility levels, delivery days per level (D-17), fee schedule (D-08), engagement stages. |
| PLT-06 | Synthetic data seeding: a deterministic generator for facilities, departments, users, engagement records and survey responses. Every synthetic record is flagged `is_synthetic = true` and labelled in the UI. |

### 5.3 Hospital engagement workflow (`ENG`)

Stages are derived from S1 §13, S5 §7, S6 and S3.

| ID | Requirement |
|---|---|
| ENG-01 | Pipeline stages: Candidate → Invitation issued → Briefing scheduled → Briefing held → Readiness assessment → Data & safeguarding arrangements agreed → Agreement signed → Onboarding (30-day sprint) → Baseline open → Baseline closed → Report delivered → Validation & priorities agreed. Terminal states: Declined, Paused, Withdrawn — each with a recorded reason. |
| ENG-02 | Each stage transition records date, user and note; required fields per stage (e.g. "Invitation issued" requires the SHHMU letter reference and date — A-12; the addressee follows S6's rules by level). |
| ENG-03 | Contacts per facility: executive sponsor, focal person, pillar focal persons (S3 Schedule C). Work contact details only. |
| ENG-04 | Readiness record (D-26): profile, readiness checklist, cohort plan (cohorts A/B/C, group sizes, night-duty adaptations), module commitment (committed / scheduled per quarter; P1 always first, enforced), focal team, budget lines applied. |
| ENG-05 | Generate draft Schedules A–D of the Annual Participation Agreement as a document from the readiness record. The fee is looked up from the fee schedule by level and module count (S4). Output is marked "Draft — subject to legal review". |
| ENG-06 | Record the signed agreement: reference (`NCCI/APA/[facility code]/[nn]`), date, commencement date, committed modules; attach the signed PDF (stored privately). |
| ENG-07 | Data-sharing agreement and data-access matrix recorded as complete before a baseline wave can be opened for that facility (gate, S3 cl. 13). |
| ENG-08 | Onboarding checklist for the 30-day sprint (S1 §13, weeks 1–4). |
| ENG-09 | Pipeline dashboard: count per stage, time in stage, overdue follow-ups, non-participation reasons. **Not visible to oversight or facility roles** (D-08). |

### 5.4 Baseline assessment tool (`ASM`)

Detailed in S2; this list is the product contract.

| ID | Requirement |
|---|---|
| ASM-01 | Instrument defined as XLSForm in Git, one file per version, semver; six blocks in order: A Consent, B Respondent profile, C P1, D P4, E P2, F P3. 60–70 items, 15–20 minutes. |
| ASM-02 | Every item has a stable code (e.g. `P1_WHO5_03`) and metadata: pillar, scale, type, min, max, reverse-scored, sensitive. Item metadata is loaded into the database from the XLSForm; scoring reads metadata, not code. |
| ASM-03 | Consent "No" ends the survey and stores nothing. |
| ASM-04 | No item asks for name, phone, staff ID, exact age or exact salary. No free-text items. Banded profile answers only. Sensitive items have "Prefer not to say". |
| ASM-05 | Two collection routes, same form: self-complete via a per-facility link/QR (ODK Web Forms/Enketo, offline after load) and enumerator-assisted via ODK Collect (offline, daily sync). |
| ASM-06 | No IP address, device ID, GPS, phone number or submitter identity reaches the platform database. Stripped at ingest and verified by an automated test. |
| ASM-07 | Department selection from the facility's own list, set by facility parameter in the link. |
| ASM-08 | Closing screen shows support contacts configured for the facility (D-12). |
| ASM-09 | Facility profile form, completed once per round by the focal person: establishment vs staff in post by cadre; shift system; staff services (counselling, staff clinic, SACCO); staff facilities (rest room, water, meals). |
| ASM-10 | Survey rounds ("waves"): baseline, Q1–Q4, midline, endline; one instrument version per wave; per-facility window of 2–3 weeks. Opening a wave for a facility requires ENG-07. |
| ASM-11 | Ingestion: hourly sync from ODK Central into the platform database (long-format answers); idempotent; duplicate flagging for the analyst. |
| ASM-12 | Instrument versions are immutable once published. A reworded item gets a new code. |

### 5.5 Scoring and dashboards (`DSH`)

| ID | Requirement |
|---|---|
| DSH-01 | Scoring job (nightly and on demand) implements S2 §6 exactly: item rescale to 0–100 with reversal; scale mean if ≥80% of items answered; respondent pillar score = mean of scale scores; facility pillar index = mean of respondent pillar scores, with n and 95% CI; standard scale scores (WHO-5 ×4, CBI mean) kept alongside. |
| DSH-02 | Disclosure control in the scoring job, not only the UI: any figure with n<5 is stored as suppressed with no value; secondary suppression per D-11. |
| DSH-03 | Dashboards read only the `score` tables and response counts. They never read raw answers. Enforced by database permissions. |
| DSH-04 | Facility dashboard: four pillar indices with n and CI; response rate against staff in post; five weakest items; breakdown by department and cadre (suppressed); change from the previous round. |
| DSH-05 | Response tracker (focal person, during the window): responses by department against staff count, hourly, no scores. |
| DSH-06 | Programme view (NCCI admin, analyst): all facilities side by side; filters by level, owner, client group; trends across rounds. Sorted alphabetically by default, never by score (no ranking, S1 §9). |
| DSH-07 | Client-group view: the programme view limited to the group's facilities. |
| DSH-08 | Every figure shows its n and data date. Synthetic data is labelled on every page and in every export. |
| DSH-09 | Accessible charts: every chart has a table alternative; colour is never the only encoding. |

### 5.6 Reports and exports (`RPT`)

| ID | Requirement |
|---|---|
| RPT-01 | Baseline report PDF per facility and wave from one fixed template: summary, response rate and limitations, four pillar indices, weakest items, suppressed breakdowns, focus areas (D-22), methodology and confidentiality notes. |
| RPT-02 | Generated from the same score data and components as the dashboard; figures match exactly. |
| RPT-03 | Report status: Draft (analyst) → Reviewed (M&E lead) → Released (visible to the facility). Only Released reports are visible to facility roles. |
| RPT-04 | Each PDF is watermarked with facility, wave, version, generation timestamp and "Confidential — for [facility] leadership". Downloads are audited. |
| RPT-05 | De-identified analyst export (CSV and XLSX) with a codebook generated from item metadata. Analyst and admin roles only; MFA; audited. Suppression does not apply to respondent-level de-identified data, which is why access is restricted. |
| RPT-06 | Target: report available within 48 hours of the window closing (S2). |

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Privacy | Anonymity is the core requirement (S2 §7). Data minimisation, purpose limitation, aggregate-only reporting to facilities. See [DATA_GOVERNANCE](../security/DATA_GOVERNANCE.md). |
| Security | TLS everywhere; encryption at rest; MFA for privileged roles; least privilege at app and database level; audit log; dependency scanning; secrets never in Git. See [THREAT_MODEL](../security/THREAT_MODEL.md). |
| Performance | Survey usable on a mid-range Android phone on 3G. Dashboard first meaningful paint under 3 s on 3G for a facility user. Public pages pass Lighthouse performance ≥90 on mobile. |
| Offline | The survey completes fully offline after first load; enumerator app fully offline (S2). Dashboards are online-only. |
| Accessibility | WCAG 2.2 AA for the public site, survey and dashboards. |
| Availability | Pilot target 99% monthly during survey windows; planned maintenance outside windows. Daily encrypted backups; quarterly restore test. |
| Localisation | English in R1; item codes language-independent (A-06). |
| Maintainability | TypeScript throughout the platform; documented runbooks for adding a facility and opening a round (S2 handover). |
| Observability | Structured logs without personal data; error tracking self-hosted or with personal-data scrubbing; uptime checks. |

## 7. Release roadmap (summary)

Details and gating in [MVP_SCOPE.md](MVP_SCOPE.md) and [IMPLEMENTATION_BACKLOG.md](IMPLEMENTATION_BACKLOG.md).

| Release | Content | Built on |
|---|---|---|
| **R1 — MVP** | Public website · Engagement workflow · Baseline tool · Institutional dashboards · Baseline reports | Foundation (identity, facility registry, audit, config) |
| R2 — Improvement cycle | Action register (owner, due date, cost, status, verification); midline/endline comparisons; leadership interview instrument; readiness evidence uploads; oversight view; quarterly scorecard | R1 facility IDs, waves, scores |
| R3 — Knowledge & Documentation Hub | Headless CMS editorial workflow (submit → verify → privacy review → publish → withdraw); approved facility profiles; Support Directory listings, vetting and concern reporting | R1 public site, identity, audit |
| R4 — Learning Academy | Moodle with SSO via the identity provider; cohorts mapped to facility IDs; completion records (full / partial / incomplete, S3 cl. 6.4) shown in the facility dashboard | R1 identity, facility registry |
| R5 — Integration & scale | Hospital KPI imports (existing definitions); technology-readiness workstream; n8n or API integrations; additional facilities and clients | All of the above |

## 8. Risks (product level)

See [THREAT_MODEL](../security/THREAT_MODEL.md) for security risks and [MVP_SCOPE](MVP_SCOPE.md) §6 for delivery risks. The top product risks are:

1. **Loss of staff trust** if anything looks traceable. Mitigation: no identifiers stored, suppression in the scoring job, visible confidentiality statements, no manager access to the tracker beyond counts.
2. **Instrument not signed off in time** (D-09). Mitigation: build on the draft instrument; the swap is a data change.
3. **Governance unresolved** (D-06, D-14, D-15, D-16). Mitigation: these block only real data, not the synthetic build.
4. **Perceived government endorsement or coercion** (S6). Mitigation: D-18 branding fix; "participation is voluntary" and the procurement sentence kept in all engagement outputs.
