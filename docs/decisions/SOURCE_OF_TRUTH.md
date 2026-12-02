# Programme Source-of-Truth Register

| | |
|---|---|
| Status | **Maintained register — v1.0, 2 December 2026** |
| Owner | Programme lead (approves changes); engineering maintains the file |
| Authority order | 1. Phase 0 Approval instruction (S0, 2 Dec 2026) · 2. Final Master Concept Note (S1, Dec 2026) · 3. Older documents (S2–S9), reference only |
| Related | [Decisions log](ASSUMPTIONS_AND_OPEN_QUESTIONS.md) · `packages/config` (machine-readable copy of SOT-01 to SOT-10) |

**Purpose.** This is the one place that states what is authoritative for software purposes, what has been superseded, and what is still outstanding. Software must follow this register. It does not silently change the programme: every entry cites its source, and only the programme lead approves changes. Older documents will be reconciled separately (S0 §1). Their inconsistencies are listed in §3 and **do not block development**.

## 1. Authoritative programme facts

| ID | Fact | Source | Implemented in |
|---|---|---|---|
| SOT-01 | **Four operational pillars, fixed names:** I. Wellbeing & Mental Resilience · II. Decent Work & Social Protection · III. Socio-Economic Wellbeing & Security · IV. Professional Growth, Leadership & Innovation. Stable codes `P1`–`P4`. Do not rename, merge or add pillars. | S1 §1, S0 D-01 | `packages/config/src/pillars.ts` |
| SOT-02 | Pillar II covers rights at work, social protection, social dialogue, dignity, occupational safety and sustainable work; **occupational safety, rest-cycle management and sustainable working conditions are intervention areas within Pillar II**. Statutory protection belongs to Pillar II; voluntary savings and personal financial capability belong to Pillar III. | S1 §5, S0 D-01 | Pillar config `interventionAreas` |
| SOT-03 | **Three core digital systems** plus a shared programme administration layer: A Health Workforce Monitoring & Assessment System · B NCCI Learning Academy (Moodle) · C NCCI Knowledge & Documentation Hub. They enable the pillars; they are not pillars. Healthcare technology and digital health is a cross-cutting workstream, not a fifth pillar. | S1 §8, §10; S0 §5 | `packages/config/src/systems.ts` |
| SOT-04 | **Operating cycle:** Monitor → Assess → Diagnose → Recommend → Implement → Develop → Follow up → Document → Scale. | S0 §11 (extends S1 §8 cycle) | `packages/config/src/cycle.ts` |
| SOT-05 | **Configurable intervention packages:** 2-day, 3-day and 5-day packages; shift-based / rotating-cohort delivery; institutional action planning; follow-up interventions; continuous learning; quarterly monitoring and reviews. Administrators configure packages by institution type, workforce size, resources, approved scope and needs. Nothing is hardcoded by facility level. | S1 §13, S0 §3 | `packages/config/src/packages.ts`; `ref.delivery_package` |
| SOT-06 | **Fees are configurable and versioned.** No fee table is permanently authoritative. No invented prices or totals (S1 §17). The software never creates commercial commitments automatically. | S0 §3, S1 §17 | `ref.fee_schedule_version`, `ref.fee_item` |
| SOT-07 | **Pillar I is the recommended starting intervention, not an enforced rule.** Assessment-driven prioritisation across all four pillars is supported. Enforcement only if the programme owner explicitly confirms it. | S0 §9 | `programmePolicy.pillar1First = "recommend"` |
| SOT-08 | **Institutional journey (configurable):** Candidate institution → Initial engagement → Leadership orientation → Readiness assessment → Participation approval → Data-sharing arrangements → Workforce baseline → Findings review → Recommendations → Institutional action plan → Intervention implementation → Continuous learning → Follow-up monitoring → Programme documentation. | S0 §9 | `packages/config/src/engagement.ts`; `ref.engagement_stage` |
| SOT-09 | **Support information is shown to all survey respondents**, never conditional on a score. No clinical alerting or emergency-response mechanism. | S0 D-12, S1 §4 | Instrument closing screen |
| SOT-10 | **Branding:** the NCCI brand only. No wording, logos or design implying government endorsement. Institutional partner branding is configurable and **off** until written authorisation is recorded. NCCI is not presented as a government department. | S0 D-18, S1 cover | `packages/config/src/branding.ts` |
| SOT-11 | **Domains:** `nccipartners.com` (public site and Knowledge Hub), `assess.`, `admin.`, `learn.`, `auth.`, `api.` (if needed). Technical services (ODK Central, n8n, CMS admin) are not openly exposed. | S1 §10, S0 §4 | `packages/config/src/domains.ts` |
| SOT-12 | **View levels:** worker — own learning and support information; facility leadership — aggregated results, gaps, action plans, progress; authorised oversight — approved facility-level indicators, findings, recommendations, implementation progress; public — reviewed, disclosure-safe findings only. Oversight privileges are never connected to commercial procurement or training purchases. | S1 §9, §12; S0 §8, §11 | `packages/authz` |
| SOT-13 | **Aggregate-only reporting** to leadership and oversight; raw responses isolated from ordinary dashboard users. The minimum cell size of 5 is **provisional** pending governance review. | S0 §8 | Aggregation policy `agg-0.1-provisional` |
| SOT-14 | **No real workforce data** is processed until the governance gates pass. Engineering approval is not authorisation to process personal data. | S0 §10, S1 §16 | Real-data switch hard-disabled (`NCCI_REAL_DATA_ENABLED` is ignored unless all gates are recorded) |
| SOT-15 | **Pilot design:** different facility levels and geographic contexts; sites are **candidates, not confirmed participants**; verify names, jurisdiction, leadership approval and readiness before invitations. | S1 §13 | Institutional candidate register |
| SOT-16 | **Proposed candidate sites** (register only, no statistics): National referral — Kiruddu; Kawempe. Regional referral — Mbarara; Mbale; West Nile RRH (site to confirm). General hospital — Mityana; Iganga. HC IV — Manafwa; Bundibugyo (designation to verify). HC III — selected Northern Uganda facilities, to be identified. | S1 §13 | `packages/config/src/candidates.ts` |
| SOT-17 | **Accreditation:** no course is represented as accredited CPD without professional council approval; until then, certificates of completion only. | S1 §7, §10 | LMS (R3) |
| SOT-18 | **Learning catalogue is proposed, not approved content.** Do not fabricate course content. | S1 §10, S0 §6 | LMS preview labelled "proposed" |
| SOT-19 | **Contribution, not attribution:** service and clinical outcomes are contribution indicators; no causal claims. | S1 §3, §15 | Report templates |
| SOT-20 | **Scoring:** no invented clinical thresholds, pillar weights or interpretations. Methodology versioned and reviewable by M&E. | S0 D-04 | `packages/scoring` |

## 2. Superseded requirements

| ID | Old requirement | Source | Superseded by | Status of old docs |
|---|---|---|---|---|
| SUP-01 | Pillar II named "Protection & Sustainable Work" | S2, S3, S4, S8, old website | SOT-01 (Decent Work & Social Protection) | Old docs to be re-issued (separate reconciliation) |
| SUP-02 | Module length fixed by level: 3 days (NRH/RRH), 2 (GH), 1 (HC IV/III); 36/24/12 hours per year | S3 cl. 6.1, S4, S5, S6, old website | SOT-05 (configurable packages) | May return as a configurable option only after programme approval |
| SUP-03 | Pillar 1 must always be the first module; contractually enforced | S3 cl. 4.2, S4, S8 | SOT-07 (recommended, not enforced) | — |
| SUP-04 | Fee tables by level and module count (e.g. NRH UGX 420m per year) | S3 cl. 7, S4 | SOT-06 (configurable, versioned, not authoritative) | Loaded only as a labelled *reference* fee version, inactive, if at all |
| SUP-05 | Domain `ncci-uganda.org` | Old `astro.config.mjs` | SOT-11 | Replaced in code |
| SUP-06 | Header tagline "Republic of Uganda · Health Workforce Strengthening" | Old website | SOT-10 | Removed in code |
| SUP-07 | Distress safeguard conditional on WHO-5 score (contacts shown when wellbeing is poor) | S2 §7 | SOT-09 | — |
| SUP-08 | Minimum cell size 5 as a fixed rule | S2 §6 | SOT-13 (provisional, policy-driven) | — |
| SUP-09 | Python + pyodk scoring | S2 §8 | ADR-003 (TypeScript) | — |
| SUP-10 | Action register deferred to R2 | Phase 0 draft roadmap | D-31 (lightweight action register in R1) | — |
| SUP-11 | Fixed quarter order P1 → P4 → P2 → P3 | S3, S5, S8 | SOT-07 + assessment-driven prioritisation; the old order is kept as a *default suggested sequence* in config | — |
| SUP-12 | Knowledge Hub on WordPress (S1 option) | S1 §8 | D-21 (headless CMS compatible with Astro, evaluated in R2) | S1 itself allowed "WordPress or suitable headless CMS" |

## 3. Outstanding issues (do not block development)

| ID | Issue | Owner | Engineering handling |
|---|---|---|---|
| OUT-01 | S3 Participation Agreement, S4 Fees Sheet and S8 pillar modules use superseded names, package lengths, P1-first and fees. | Programme team (separate reconciliation) | Software follows SOT; no generated document copies superseded terms. |
| OUT-02 | S2 instrument item list not signed off; scale licences unconfirmed. | M&E lead | Draft instrument labelled "draft — not validated". |
| OUT-03 | Aggregation threshold and policy final values. | Data governance + M&E | Provisional policy, versioned. |
| OUT-04 | Hosting, transfers, retention, controller/processor, PDPO, ethics, data-sharing, clinical safeguarding, methodology approval, oversight access. | Legal / programme | Real-data collection disabled. |
| OUT-05 | SHHMU dual role (introducing facilities and verifying results), raised in S6. | Programme lead / SHHMU | Oversight roles separated from engagement roles in authz. |
| OUT-06 | National vacancy figure on the website needs re-verification against the latest MoH HRH audit (S6 note). | Programme team | Shown with source and "to be re-verified" note. |
| OUT-07 | Facility names and designations unverified (S1 §13). | Programme team | Candidate register marks each as "to verify". |
| OUT-08 | Original Master Development Brief text unavailable (Q-01). | Programme lead | Requirements gaps listed in Q-01. |
| OUT-09 | The four-pillar graphic printed on every page of the published Master Concept Note PDF (D-37) labels Pillar II "Protection & Sustainable Work" (superseded, SUP) and shows a ₹ sign in the Pillar III icon. The document text uses the approved name. | Programme lead | Published as supplied (D-37). The website and code always use SOT-01 names; replace the PDF when a corrected version exists. |

## 4. Change procedure

1. A proposed change cites its source (a new programme document or a programme-lead instruction).
2. Engineering updates this register **and** `packages/config` in the same commit.
3. The decisions log records the decision, date and approver.
4. Superseded entries move to §2; they are never deleted.
