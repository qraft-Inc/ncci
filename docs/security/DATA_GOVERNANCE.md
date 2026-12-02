# Data Governance — NCCI Digital Ecosystem

| | |
|---|---|
| Status | **v0.2 (2 December 2026) — not legal advice.** A qualified Ugandan data protection practitioner must review it before any real data is collected (S1 §16). Engineering approval is **not** authorisation to process personal data (S0 §10). |
| Date | 2 December 2026 |
| Legal frame | Data Protection and Privacy Act, 2019 (Uganda) and its 2021 Regulations; Personal Data Protection Office (PDPO) |
| Related | [Threat model](THREAT_MODEL.md) · [Schema](../architecture/DATABASE_SCHEMA.md) · [Roles](../product/USER_ROLES_AND_PERMISSIONS.md) · Decisions D-06, D-11–D-16, D-27 |

## 1. Principles

1. **Anonymity first.** Survey answers are collected without identity. No role, including NCCI admins, can link answers to a person (S2 §2).
2. **Supportive assessment, not oversight of individuals.** Individual wellbeing or financial responses are never used for discipline, performance ranking, employment decisions or commercial targeting (S1 §16; S3 cl. 12).
3. **Minimum necessary.** Banded profile answers only; no free text; no amounts (S2 §3).
4. **Aggregate to facilities, suppress small groups.** Facility roles see aggregates with n<5 suppressed (D-11).
5. **Purpose limitation.** Data is used to measure and improve workforce conditions at the facility and programme level, and for evaluation if approved (D-16).
6. **No real data before the gates in §9.** All development uses synthetic data (A-08).

## 2. Data inventory and classification

| Data set | Examples | Personal? | Class | Location | Who can see |
|---|---|---|---|---|---|
| D1 Public content | Pillar pages, resources | No | Public | Git, static site | Everyone |
| D2 Public form submissions | Name, organisation, email, message | Yes | Restricted — personal | `intake.message` | NCCI engagement officers, admin |
| D3 Facility registry | Facility name, level, owner, departments, staff counts | No (institutional) | Internal | `core` | NCCI roles; facility roles for their own facility |
| D4 Facility officials' contacts | Executive sponsor, focal person (work contacts) | Yes | Restricted — personal | `engagement.contact` | NCCI engagement, admin |
| D5 Engagement and commercial data | Stages, fees, budget lines, agreement, reasons for non-participation | No (mainly) | Confidential — commercial | `engagement`, `ref.fee_schedule` | NCCI engagement, admin. **Not** oversight, **not** facility roles (except their own agreement documents). |
| D6 Raw survey answers | Wellbeing, burnout, violence, injuries, financial stress, banded profile | Health-related data about people who are not directly identified; treated as **special personal data** for safeguards | Restricted — sensitive | `assess` + ODK Central | Worker processes; analysts via the de-identified export only |
| D7 Facility profile | Establishment vs in post, services | No (institutional) | Internal | `assess.facility_profile` | NCCI; facility leadership |
| D8 Scores | Pillar indices, item means, n, CI (suppressed) | No (aggregate) | Confidential | `analytics` | Scoped facility, client-group and NCCI roles |
| D9 Reports and exports | Baseline PDFs; de-identified CSV/XLSX | Reports: no. Exports: de-identified respondent-level. | Confidential / Restricted | Object storage | Reports: scoped roles after release. Exports: analyst, admin. |
| D10 Platform users | Name, work email, roles, scope; credentials in Keycloak | Yes | Restricted — personal | `core.app_user`, Keycloak | Admin |
| D11 Audit log | Actor, action, object, time | Yes (about platform users) | Confidential — integrity | `audit.event` | Admin; auditors on request |

**Anonymous vs personal.** Answers stored without identifiers are designed to be anonymous. But small facilities and rare profile combinations mean re-identification cannot be ruled out entirely (THREAT_MODEL RI-9). D6 is therefore handled with the safeguards for sensitive personal data, which is the cautious reading of the Act.

## 3. Roles under the Act (to be confirmed — D-15)

| Role | Proposed holder | Notes |
|---|---|---|
| Data controller for survey data (D6–D9) | NCCI contracting entity (lead consortium member) | Determines purposes and means. Registration with the PDPO required. |
| Data processor — M&E | M&E partner (e.g. the consortium M&E member) | Under a written processing agreement. |
| Data processor — hosting | Hosting provider (D-06) | Processing agreement; location named in consent and agreements. |
| Recipient of aggregates | Each facility (its own results); client groups (their facilities) | Under a data-sharing agreement per facility (S3 cl. 13, Schedule C access matrix). |
| Controller for D2, D4, D10 | NCCI contracting entity | — |

## 4. Lawful basis and consent

- **Survey (D6):** informed, voluntary consent on the first screen (purpose, voluntariness, anonymity, who sees grouped results, storage location, duration, how to ask questions). A "No" ends the survey and stores nothing. Because employees may feel pressure from employers, the survey is run by NCCI, not the hospital, and the consent text says the hospital never sees individual answers.
- **Facility profile (D7), registry (D3):** institutional data under the participation agreement.
- **Contacts (D2, D4, D10):** contractual or legitimate-interest basis, with a privacy notice at collection.
- **Research use (D-16):** if results will be published as research, research ethics committee approval and UNCST registration are required **before** collection; the consent text must cover it.

Draft consent text is an R1 deliverable (backlog E5) and must be approved by the DPO, the Pillar 1 lead and the M&E lead.

## 5. Access control (data-access matrix)

The full permission matrix is in [USER_ROLES_AND_PERMISSIONS.md](../product/USER_ROLES_AND_PERMISSIONS.md). Governance rules:

1. Raw answers (D6) are never shown in any UI. Analysts receive de-identified exports only, with MFA, audit and expiry.
2. Facility roles see only their own facility's aggregates. Client-group roles see only their group's facilities.
3. Oversight roles (SHHMU, MoH) see approved facility-level indicators and implementation status only. No commercial data, no breakdowns below facility level (R2; enabled after Q-06).
4. Engagement roles see commercial data, never survey data beyond the facility's released report.
5. System administrators have infrastructure access; reading application data requires break-glass access, which is logged and reviewed.
6. Access is reviewed quarterly; leavers are removed within 2 working days.

## 6. Disclosure control rules (D-11)

| Rule | Specification |
|---|---|
| Primary suppression | Any figure based on fewer than 5 respondents is displayed as "fewer than 5 responses". Value, CI and n are not stored for that cell. |
| Secondary suppression | Within a breakdown, if any cell is suppressed, also suppress the next-smallest cell(s) until at least 2 cells are suppressed and their combined n ≥ 5. |
| Complement rule | If a breakdown has exactly two groups, suppress both if either is under 5 (S2). |
| One dimension at a time | No cross-tabulation of department × cadre × sex in R1. |
| Small facilities | If the whole facility has n<5 for a pillar, the pillar index is suppressed and the report says so. |
| Where enforced | In the scoring job (stored data), and again in the UI and report renderer. |
| Item means | "Five weakest items" use the same rules. |
| Response tracker | Counts by department, hourly, no scores; departments under 5 staff merged into "Other". |
| Public outputs | Only reviewed, disclosure-safe aggregates. Never facility-identifiable sensitive findings without the facility's written approval (S1 §11). |

## 7. Retention and deletion (proposal — D-14)

| Data | Retention | Then |
|---|---|---|
| Raw answers (`assess.answer`, ODK Central copy) | Programme period + 12 months | Delete; keep scores and the codebook. |
| De-identified exports | 7 days in object storage | Auto-delete; the analyst's local copy is governed by the processing agreement. |
| Scores, released reports | Programme period + 5 years (evaluation and institutional memory) | Review. |
| Public form submissions | 12 months after closure | Delete. |
| Engagement records | Contract period + 6 years (contractual records) | Review with legal. |
| Audit log | 3 years | Archive, encrypted. |
| Backups | 35 days rolling | Expire. Deletions take effect in backups at the latest after 35 days. |

## 8. Data subject rights

- **Survey respondents:** answers cannot be linked to a person, so access, correction and erasure requests cannot be fulfilled for individual answers. The consent screen states this. Respondents can decline, skip sensitive items ("Prefer not to say") or stop at any time before submitting.
- **Contacts, users and form submitters:** access, correction and deletion via the NCCI privacy contact, answered within the Act's statutory period.

## 9. Gates before any real data (from S1 §16 and S2 §7)

All must be complete and signed off by the programme lead. The platform blocks opening a real (non-synthetic) wave until an admin records each item.

| # | Gate | Evidence |
|---|---|---|
| G1 | Data protection impact assessment approved | DPIA document |
| G2 | PDPO registration of controller and processors | Registration certificates |
| G3 | Hosting location decided; cross-border transfer legal opinion if outside Uganda (D-06) | Legal opinion; client acceptance (e.g. KCCA) |
| G4 | Data-sharing agreement signed with each facility/client, including the data-access matrix | Signed agreements (ENG-07) |
| G5 | Ethics/UNCST decision (D-16) | Approval or a documented decision that it is not required |
| G6 | Instrument v1.0.0 signed off; scale licences confirmed (D-09) | Sign-off record |
| G7 | Consent text and support contacts approved (Q-07) | Approved text |
| G8 | Security testing passed (penetration test or equivalent review); privacy review that no identifying field exists | Test report |
| G9 | Backup restore test and incident response runbook tested | Test record |
| G10 | Retention schedule approved (D-14) | Approved schedule |

## 10. Synthetic data policy

1. All Phase 0 and R1 build, test, demo and training data is synthetic, generated by `packages/synthetic-data` with a fixed seed.
2. Synthetic facilities have fictional names (D-19), e.g. "Demo Regional Referral Hospital A"; real candidate facility names are not used with synthetic scores.
3. Every synthetic record has `is_synthetic = true`; every page and export shows a "Synthetic demonstration data" banner.
4. Real data is never copied into local, CI or staging environments, including "anonymised" copies.
5. Synthetic distributions are plausible but must not be presented as findings or used in any publication.

## 11. Incidents

A suspected breach is escalated to the DPO immediately. Contain, assess and record; notify the PDPO and affected parties as the Act and Regulations require; review within 30 days. The runbook is a pre-production deliverable (gate G9).

## 12. Publication (Knowledge Hub, R3)

Facility focal person submits → technical team verifies accuracy and consent → editorial and privacy review → authorised publication → periodic review or withdrawal (S1 §11). No personal wellbeing responses, identifiable clinical information, unverified allegations or sensitive facility findings are published without authorisation. Limitations and unsuccessful interventions are reported as well as successes.

## Additions in v0.2

- **Small-cell threshold is provisional:** suppression uses the active aggregation policy's `minCellSize`, currently 5 (`agg-0.1-provisional`, ADR-007). The data governance and assessment methodology review sets the final value (D-11b). Suppressed cells store no value, CI or n (DB check constraint). Every stored score records the scoring method and policy versions used.
- **Additional safeguards:** only precomputed breakdowns, with no ad-hoc filters; one breakdown dimension at a time; a per-user query budget, audited; no free text (`allowFreeText = false`); ODK metadata stripped at ingest; respondent-level de-identified exports only for analyst and admin roles, with an MFA re-prompt, audit and a 7-day expiry. Raw responses (`assess`) are never readable by the platform application role.
- **Pending professional review (S0 §10):** hosting jurisdiction; international transfers; retention; controller and processor responsibilities; PDPO registration; research ethics; data-sharing agreements; clinical safeguarding; assessment methodology approval; authorised oversight access.
- **Enforcement in software:** gates G1–G10 are rows in `core.governance_gate`. Passing a gate needs an evidence reference and two different people. A database trigger refuses to open any non-synthetic assessment window unless every gate has passed, the environment is `production` and `realDataCollectionEnabled` is true.
- **Institutional candidate register:** real proposed pilot sites are held only in `core.candidate_institution`, with a verification status and no statistics. The register is structurally isolated from scores, readiness, recommendations and actions (D-19).
- **Oversight access (SOT-12):** when it is enabled (R5), oversight users see institutional findings, recommendations, implementation progress and approved aggregated outcomes, for authorised institutions only. They never see commercial data, and oversight privileges are never connected to procurement or training purchases.
- **Support information (SOT-09):** shown to every respondent, never conditional on a score. There is no clinical alerting or emergency-response mechanism.
- **Partner branding (SOT-10):** shown only when a partner is activated in config **and** a written authorisation reference and date are recorded.
- **Mbarara demonstration:** synthetic data only, on a fictional demo hospital. The questionnaire preview stores and sends nothing.
