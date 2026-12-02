# Product Requirements Document — NCCI Digital Ecosystem

| | |
|---|---|
| Status | **v0.2 — revised after Phase 0 approval (2 December 2026)** |
| Requirements baseline | Original Master Development Brief prompt (text pending, Q-01) + Final Master Concept Note (S1) + Phase 0 Approval (S0) |
| Related | [Source of truth](../decisions/SOURCE_OF_TRUTH.md) · [MVP scope](MVP_SCOPE.md) · [Mbarara demo](MBARARA_DEMONSTRATION.md) · [Roles](USER_ROLES_AND_PERMISSIONS.md) · [Journeys](USER_JOURNEYS.md) · [Acceptance](ACCEPTANCE_CRITERIA.md) · [Feature status](FEATURE_STATUS.md) |

## 1. Context

NCCI is a proposed five-year programme, technology-enabled and pilot-first, to strengthen the wellbeing, safety, welfare, professional development and leadership of Uganda's health workforce. It complements existing health-sector structures and does not create a parallel regulatory or service-delivery system (S1 §1).

### 1.1 Four operational pillars (SOT-01, fixed)

| Code | Pillar | Core response (S1) |
|---|---|---|
| `P1` | I. Wellbeing & Mental Resilience | Whole-person wellbeing, peer support, safe referral pathways |
| `P2` | II. Decent Work & Social Protection | Rights at work, social protection, social dialogue, dignity, occupational safety and sustainable work (incl. rest-cycle management) |
| `P3` | III. Socio-Economic Wellbeing & Security | Financial capability, welfare mechanisms, access to appropriate support |
| `P4` | IV. Professional Growth, Leadership & Innovation | Leadership, growth, CME, mentorship, digital capability, recognition, QI innovation |

Pillar I is the **recommended** starting intervention; prioritisation can be assessment-driven across all four (SOT-07).

### 1.2 Three core digital systems + shared administration (SOT-03)

| System | Responsibilities (S0 §5) | Surface |
|---|---|---|
| **A — Health Workforce Monitoring & Assessment System** | Institutional readiness assessments; healthcare worker baseline; continuous monitoring; assessment reports; institutional recommendations; midline/endline; programme evidence; authorised oversight dashboards | `assess.nccipartners.com` + ODK Central |
| **B — NCCI Learning Academy** (Moodle) | Continuous development; courses across the four pillars; hospital cohorts; blended learning; assessments; completion tracking; certificates (completion only until accredited); pathways | `learn.nccipartners.com` |
| **C — NCCI Knowledge & Documentation Hub** | Public programme information; institutional engagement; documentation; implementation stories; approved impact evidence; research and publications; resources; knowledge management | `nccipartners.com` (Astro + headless CMS in R2) |
| **Shared programme administration layer** | Institution registry, engagement pipeline, identity (Keycloak), roles and scopes, configuration, audit, notifications | `admin.nccipartners.com` |

### 1.3 Operating cycle (SOT-04)

Monitor → Assess → Diagnose → Recommend → Implement → Develop → Follow up → Document → Scale. Every release maps its features to this cycle (§7).

## 2. Problem

Workforce support is fragmented across HR, occupational health, welfare, training and supervision. Facilities identify problems without a practical action plan, budget, accountable owner or follow-up; training happens without a baseline or evidence of workplace change (S1 §2). NCCI connects these functions through a common assessment-and-improvement cycle, supported by three digital systems.

## 3. Goals and non-goals

### 3.1 Release 1 goals

| # | Goal |
|---|---|
| G1 | A professional public website that presents the programme and the four pillars accurately, without implying government endorsement. |
| G2 | Shared authentication and an institution registry used by all three systems. |
| G3 | A configurable engagement pipeline covering the full institutional journey (SOT-08) without creating commercial commitments. |
| G4 | A configurable institutional readiness assessment. |
| G5 | An anonymous, offline-capable workforce baseline via ODK, a transparent versioned scoring engine and a configurable aggregation policy. |
| G6 | Institutional dashboards and assessment reports. |
| G7 | A practical pathway from findings to action: lightweight recommendation and action registers. |
| G8 | A foundation that Systems B and C and later releases plug into without rework. |

### 3.2 Non-goals

Identifying respondents; individual tracking (D-13); HR, payroll, HMIS or clinical integration; patient data; diagnosis, clinical screening or regulated financial advice; clinical alerting or emergency response (SOT-09); facility rankings or league tables; invented weights, thresholds or interpretations (SOT-20); automatic commercial commitments or invoicing (SOT-06); generating letters in a government body's name; real personal data before governance gates (SOT-14).

## 4. Users

See [USER_ROLES_AND_PERMISSIONS.md](USER_ROLES_AND_PERMISSIONS.md). In summary: public visitors; staff respondents (no login); enumerators; facility focal persons; facility leadership; client-group viewers; NCCI engagement officers, M&E analysts and programme admins; oversight viewers (SHHMU, MoH — R5, role defined in R1); Knowledge Hub editors and reviewers (R2); learners, facilitators and LMS admins (R3); system administrators.

## 5. Functional requirements — Release 1

### 5.1 Public website — System C front end (`WEB`)

| ID | Requirement |
|---|---|
| WEB-01 | Pages for every navigation route: Home; About (problem, approach, governance — proposed, pilot design); The Four Pillars + one page per pillar; How It Works (operating cycle, configurable packages, shift-based delivery); For Institutions (participation journey); The Digital Ecosystem (three systems); Support Directory (information only); Resources; Contact. |
| WEB-02 | Pillars, systems, cycle and packages are rendered from `packages/config` (one source). |
| WEB-03 | Status labels on claims ("proposed", "candidate", "indicative", "to be verified"). No government endorsement implied; no government logos unless partner branding is activated after written authorisation (SOT-10). No prices. |
| WEB-04 | Expression-of-interest and contact forms posting to the platform intake API. No third-party trackers. Privacy notice. Works without JavaScript. |
| WEB-05 | Previews for Mbarara (clearly labelled): Knowledge Hub preview (structure only, no fabricated stories); Learning Academy preview (S1 proposed catalogue, labelled "proposed"). |
| WEB-06 | Static, mobile-first, WCAG 2.2 AA, self-hosted fonts, canonical domain `nccipartners.com`. |

### 5.2 Shared administration layer (`PLT`)

| ID | Requirement |
|---|---|
| PLT-01 | Keycloak OIDC sign-in; TOTP for privileged roles; respondents never authenticate. |
| PLT-02 | RBAC with institutional scope (facility, client group, all) checked server-side on every request; RLS as defence in depth. |
| PLT-03 | Append-only, hash-chained audit log of sign-ins, permission changes, raw-data reads, exports and downloads. |
| PLT-04 | Institution registry: name, type/level, owner, district, region, client group, departments, status. |
| PLT-05 | **Institutional candidate register**, separate from the registry, holding the proposed pilot sites (SOT-16) with verification status; never linked to statistics. |
| PLT-06 | Versioned configuration: pillars, systems, engagement stages (configurable), delivery packages (configurable), fee schedule versions (configurable, none active by default), aggregation policies, programme policy (Pillar I recommend/enforce), branding. |
| PLT-07 | Synthetic data generator (fictional institutions), synthetic flags and banners; environment assertions. |
| PLT-08 | Governance gate register; real-data collection disabled until all gates pass (SOT-14). |

### 5.3 Engagement pipeline (`ENG`)

| ID | Requirement |
|---|---|
| ENG-01 | Default stages (SOT-08): Candidate institution → Initial engagement → Leadership orientation → Readiness assessment → Participation approval → Data-sharing arrangements → Workforce baseline → Findings review → Recommendations → Institutional action plan → Intervention implementation → Continuous learning → Follow-up monitoring → Programme documentation. Terminal: Declined, Paused, Withdrawn (with reason). **Stages are configurable** (add, rename, reorder, required fields) by the programme admin. |
| ENG-02 | Each transition records date, user, note and stage-specific fields (e.g. SHHMU letter reference for invitations, recorded but never generated — A-12). |
| ENG-03 | Institutional contacts (work details) and meetings (orientation, findings review, quarterly review). |
| ENG-04 | "Participation approval" records the **institution's own** approval reference; the software never marks an institution as approved on its own (S0 §9). |
| ENG-05 | Package selection from configured packages; any fee shown comes from an **explicitly selected, active fee version**, labelled "indicative — subject to the institution's own approval and procurement". No automatic commitment. |
| ENG-06 | Data-sharing gate: the data-sharing agreement and access matrix are recorded before any baseline window can open. |
| ENG-07 | Pipeline dashboard (NCCI engagement and admin only): counts by stage, time in stage, overdue follow-ups, reasons for non-participation (S1 §13). |
| ENG-08 | Configurable onboarding checklist (default: the 30-day sprint, S1 §13). |

### 5.4 Readiness assessment (`RDY`)

| ID | Requirement |
|---|---|
| RDY-01 | A configurable, versioned checklist instrument (institutional, not personal): leadership commitment, focal team, protected time, existing HR/OHS/welfare/CME/QI structures, referral pathways, data access, venue and logistics, budget lines identified, digital readiness. Items are grouped by pillar and by cross-cutting area. |
| RDY-02 | Each item: status (in place / partial / not in place / unknown), note, and an evidence reference (an evidence file upload comes in R4). |
| RDY-03 | Readiness summary per pillar and area, with no invented scoring weights: counts by status only, unless M&E approves a method. |
| RDY-04 | Completed by the NCCI engagement officer with the focal person; visible to the institution's leadership. |

### 5.5 Workforce baseline and ODK (`ASM`)

| ID | Requirement |
|---|---|
| ASM-01 | Instrument as XLSForm in Git, versioned (semver); blocks: Consent, Profile, then one block per pillar. Draft `0.1.0-draft` until M&E sign-off (D-09). |
| ASM-02 | Item metadata (code, pillar, scale, min, max, reverse, sensitive, scored) imported to `assess.item`; scoring reads metadata. |
| ASM-03 | Consent "No" ends the form with no submission. |
| ASM-04 | No identifying items, no free text, banded profile, "Prefer not to say" on sensitive items. |
| ASM-05 | Self-complete via a per-facility token link and QR; enumerator route via ODK Collect; offline-capable. |
| ASM-06 | Ingest allow-list per ODK_INTEGRATION §4; disallowed fields quarantine the submission. |
| ASM-07 | Closing screen shows approved support information to **all** respondents (SOT-09). |
| ASM-08 | Facility profile form (establishment vs in post by cadre, shift system, staff services, staff facilities). |
| ASM-09 | Waves (baseline, follow-up, midline, endline) with per-facility windows; non-synthetic windows require all governance gates. |
| ASM-10 | Hourly sync, idempotent; quality review (duplicates, speeders, response > staff in post). |

### 5.6 Scoring and aggregation (`SCR`)

| ID | Requirement |
|---|---|
| SCR-01 | Scoring method `sm-0.1` per S2 §6: rescale to 0–100 with reversal; scale mean if the completeness rule is met (80%, configurable in the method); respondent pillar score = mean of scale scores; facility pillar index = mean, with n and 95% CI; published scale scores kept alongside. No composite; no clinical cut-offs. |
| SCR-02 | Aggregation policy applied in the scoring job (ADR-007): minimum cell (provisional 5), secondary suppression, one breakdown dimension, allowed dimensions, minimum groups. |
| SCR-03 | Each score row records the method version and policy version; re-scoring is deterministic. |
| SCR-04 | `METHOD.md` per method version for M&E review; hand-calculated fixtures. |

### 5.7 Dashboards (`DSH`)

| ID | Requirement |
|---|---|
| DSH-01 | Facility dashboard: four pillar indices (n, CI), response rate, weakest items, precomputed breakdowns only, change from the previous wave; readiness summary; recommendation and action status. |
| DSH-02 | Response tracker: counts by department, hourly, no scores. |
| DSH-03 | Programme view (NCCI) and client-group view: alphabetical, no ranking; filters by type, owner, group. |
| DSH-04 | Every figure shows n, data date, method and policy version; synthetic banner where applicable; accessible charts with tables. |
| DSH-05 | Dashboards read `analytics` and `improve` only; never `assess`. |

### 5.8 Reports (`RPT`)

| ID | Requirement |
|---|---|
| RPT-01 | Institutional assessment report (PDF) per facility and wave: summary; response rate and limitations; readiness summary; four pillar indices; weakest items; suppressed breakdowns; findings; recommendations (from the register); methodology; confidentiality; contribution-not-attribution statement. |
| RPT-02 | Draft → Reviewed → Released → Withdrawn; two-person rule; watermark; SHA-256; audited downloads. |
| RPT-03 | De-identified export for analysts (CSV/XLSX + codebook), MFA re-prompt, audited, expiring. |

### 5.9 Recommendations and actions — lightweight (`IMP`)

| ID | Requirement |
|---|---|
| IMP-01 | Recommendation register per institution: title, pillar(s), linked finding (pillar index, weakest item or readiness item), rationale, priority (high / medium / low, set by people, not computed), source wave, status (proposed → agreed at findings review → declined). |
| IMP-02 | Action register: action linked to a recommendation, owner (role/title, not a staff ID), due date, estimated cost (optional, UGX), status (not started / in progress / done / blocked / dropped), verification note. |
| IMP-03 | Visible to the institution's leadership and focal person and to NCCI; summarised on the dashboard and in the report. Oversight sees status summaries in R5. |
| IMP-04 | The software suggests no recommendation automatically. It may highlight the weakest pillars and items as *prompts*; the wording is written by people (SOT-20). |

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Privacy | Anonymity by construction; aggregation policy; data minimisation; no real data before the gates. |
| Security | TLS; encryption at rest; MFA for privileged roles; least privilege (app and DB); audit; dependency and secret scanning; no internal services exposed. |
| Performance | Survey usable on mid-range Android over 3G; dashboard first paint < 3 s on 3G; public pages Lighthouse ≥ 90 on mobile. |
| Offline | Survey fully offline after load; enumerator app offline. |
| Accessibility | WCAG 2.2 AA everywhere. |
| Configurability | Pillar display text, stages, packages, fees, aggregation policy, scoring method, branding and Pillar I policy are data, versioned where they affect results. |
| Maintainability | TypeScript, ADRs, runbooks, feature status register. |

## 7. Release roadmap (S0 §6; releases may overlap)

| Release | Content | Cycle stages served |
|---|---|---|
| **M0 — Mbarara demonstration** (by 15 Dec 2026) | Working vertical slice on synthetic data: see [MBARARA_DEMONSTRATION.md](MBARARA_DEMONSTRATION.md) | Illustrates the whole cycle |
| **R1 — Foundation, Engagement and Baseline** | Public website · shared auth · institution registry + candidate register · engagement pipeline · readiness assessment · baseline collection · ODK integration · scoring engine · institutional dashboards · assessment reports · basic recommendation register · basic action register | Monitor, Assess, Diagnose, Recommend, (start) Implement |
| **R2 — Knowledge & Documentation Hub** | Headless CMS compatible with Astro (Payload or Directus — D-21); structured collections; activity documentation; hospital profiles; media library; publications; resources; impact stories; editorial workflow; publication approvals | Document |
| **R3 — Learning Academy** | Supported Moodle; NCCI branding; Keycloak SSO; four pillar course categories; approved course shells (no fabricated content); institutional cohorts; enrolment; progress; completion sync | Develop |
| **R4 — Institutional Implementation Management** | Comprehensive action plans; intervention catalogue; implementation packages; budget management; training schedules; staff cohorts; programme management; quarterly reviews; evidence management | Implement, Follow up |
| **R5 — National Monitoring & Programme Intelligence** | Authorised oversight dashboards; cross-institutional monitoring; midline/endline comparisons; indicator management; hospital KPI integrations; national reporting; workflow automation (n8n); programme evaluation | Follow up, Scale |

## 8. Product risks

1. Loss of staff trust → anonymity by construction, aggregation policy, visible confidentiality statements.
2. Unvalidated instrument or method → draft labels; M&E sign-off; versioned methods.
3. Governance unresolved → blocks real data only.
4. Perceived endorsement or coercion → SOT-10 branding; oversight separated from commerce; "participation is voluntary".
5. Demo results mistaken for findings → fictional institutions, banners, "illustrative" labels everywhere (D-19).
