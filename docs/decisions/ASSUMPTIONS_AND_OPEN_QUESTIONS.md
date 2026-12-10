# Assumptions, Open Questions and Decisions

| | |
|---|---|
| Status | **v0.2 — updated after the programme lead's Phase 0 approval (2 December 2026)** |
| Date | 2 December 2026 |
| Phase | Sprint 0 authorised. Synthetic data only. No production deployment. No real personal data. |
| Related | [Source-of-truth register](SOURCE_OF_TRUTH.md) · [ADRs](adr/) · [PRD](../product/PRD.md) · [MVP scope](../product/MVP_SCOPE.md) · [Feature status](../product/FEATURE_STATUS.md) |

This register logs every decision, assumption and open question. Other documents cite items by ID (`D-xx`, `A-xx`, `Q-xx`). Decided items keep their row with the outcome, date and approver. The authoritative programme facts that result from these decisions are kept in [SOURCE_OF_TRUTH.md](SOURCE_OF_TRUTH.md).

## 1. Requirements baseline

The combined programme and product requirements baseline is (Approval §13):

1. **The original Master Development Brief prompt.** It is not available as a file. Only its Phase 0 instruction was supplied in this workstream (see Q-01).
2. **The NCCI Final Master Concept Note, December 2026 (S1).** The primary authoritative programme reference.
3. **The Phase 0 Approval and Strategic Direction instruction, 2 December 2026 (S0).**

Older documents (S2–S9) are reference material. Where they conflict with S1 or S0, S1 and S0 prevail; the conflict is recorded in the source-of-truth register and is not allowed to block development.

## 2. Source documents

| Ref | Document | Date | Status |
|---|---|---|---|
| **S0** | Phase 0 Approval and Strategic Direction (programme lead instruction) | 2 Dec 2026 | **Authoritative** (decisions) |
| **S1** | NCCI Master Concept Note (Final) | Dec 2026 | **Authoritative** (programme) |
| S2 | NCCI Baseline Tool — Developer Guide | 6 Nov 2026 | Reference; superseded where it conflicts with S0/S1 |
| S3 | NCCI Annual Participation Agreement v3 | Oct 2026 | Reference; to be reconciled separately |
| S4 | NCCI Programme Fees Sheet v3 | Oct 2026 | Reference only; fees are configurable and versioned (S0 §3) |
| S5 | NCCI Hospital Executive Brief v2 | Oct 2026 | Reference |
| S6 | NCCI Hospital Introduction Letter (HMU) v4 | Oct 2026 | Reference |
| S7 | NCCI Readiness and Budget Workbook v1 — Guide | Sep 2026 | Reference |
| S8 | Pillar 1–4 Module documents | Oct 2026 | Reference; to be reconciled separately |
| S9 | Programme Concept Note v4; Pilot Portfolio Concept Note | Sep–Oct 2026 | Reference (candidate facilities) |
| S10 | Existing repository (Astro 7 site) | — | Preserved; migrated to `apps/web/` |
| S11 | Earlier prototype `FOWF/care-economy` | — | Prior art only |

## 3. Decisions

### 3.1 Decided

| ID | Decision | Outcome | Date | Approver | ADR |
|---|---|---|---|---|---|
| **D-01** | Pillar II name | **Approved: "Decent Work & Social Protection".** Occupational safety, rest-cycle management and sustainable working conditions are intervention areas within Pillar II. Pillar names are fixed and identical everywhere. | 2 Dec 2026 | Programme lead | — (programme fact, SOT-01) |
| **D-02** | Technology stack | **Approved:** keep the Astro public website; Next.js + TypeScript for the programme application; PostgreSQL; established open-source systems over rebuilding. | 2 Dec 2026 | Programme lead | [ADR-001](adr/ADR-001-monorepo-and-stack.md) |
| **D-03** | Survey collection | **Approved:** self-hosted ODK Central, offline where appropriate. The integration architecture, security model, sync and data lifecycle are documented in [ODK_INTEGRATION.md](../architecture/ODK_INTEGRATION.md). | 2 Dec 2026 | Programme lead | [ADR-002](adr/ADR-002-odk-central.md) |
| **D-04** | Scoring language | **Approved: TypeScript**, on condition that the methodology is versioned, transparent, configurable, comprehensively tested and independently reviewable by M&E. No invented clinical thresholds, pillar weights or interpretations. | 2 Dec 2026 | Programme lead | [ADR-003](adr/ADR-003-typescript-scoring.md) |
| **D-05** | Identity provider | **Approved: Keycloak** as central IAM; MFA for privileged users; institutional scopes; future SSO with Moodle and the CMS. Survey respondents never authenticate. | 2 Dec 2026 | Programme lead | [ADR-004](adr/ADR-004-keycloak.md) |
| **D-07** | Domain | **Confirmed: `nccipartners.com`.** Map: root (public site + Knowledge Hub), `assess.`, `admin.`, `learn.`, `auth.`, `api.` (only if a separate API endpoint is needed). ODK Central, n8n and CMS administration use secured access arrangements, not open public subdomains. `ncci-uganda.org` references removed. | 2 Dec 2026 | Programme lead | [ADR-006](adr/ADR-006-domains-and-service-exposure.md) |
| **D-12** | Support contacts | **Approved:** approved support information is shown to **all** respondents; never conditional on a score; no clinical alerting or emergency-response mechanism. | 2 Dec 2026 | Programme lead | — (SOT-09) |
| **D-17** | Delivery model | **Superseded by S0 §3:** intervention packages are configurable (2-, 3-, 5-day; shift-based; action planning; follow-up; continuous learning; quarterly reviews). The older level-based 3/2/1-day arrangement is **not** hardcoded; it may be added as a configurable option only after programme approval. | 2 Dec 2026 | Programme lead | — (SOT-05) |
| **D-08** | Commercial data | **Revised:** fees are configurable and versioned; the S4 Fees Sheet is not permanently authoritative. The engagement workflow never creates commercial commitments automatically or implies institutional approval. No invoicing. Commercial data is invisible to oversight roles. | 2 Dec 2026 | Programme lead | — (SOT-06) |
| **D-18** | Government branding | **Approved:** remove wording, logos or design elements implying government endorsement; keep the NCCI brand; provide configurable institutional partner branding, **off by default**, that can be activated after written authorisation. | 2 Dec 2026 | Programme lead | — (SOT-10) |
| **D-19** | Synthetic data | **Approved:** fictional facilities and synthetic workforce records in demo, dev and test. Real proposed pilot facilities are kept in a separate **institutional candidate register** with no fabricated statistics attached. | 2 Dec 2026 | Programme lead | [ADR-005](adr/ADR-005-data-separation-and-synthetic-data.md) |
| **D-23** | Repository layout | **Approved:** migrate the Astro site to `apps/web/`, preserving functionality, assets, URLs and design; create a recoverable baseline first (tag `baseline/pre-sprint0`). | 2 Dec 2026 | Programme lead | [ADR-001](adr/ADR-001-monorepo-and-stack.md) |
| **D-11** | Disclosure threshold | **Partly decided:** aggregate-only reporting to leadership and oversight is approved. The threshold of 5 is **provisional**; the final value is set by the data governance and methodology review. The scoring engine reads a **versioned aggregation policy** (config, not code). Safeguards required against repeated filtering, small groups, cross-tabulation, differencing, free text, metadata and unauthorised exports. | 2 Dec 2026 | Programme lead | [ADR-007](adr/ADR-007-aggregation-policy.md) |
| **D-29** | "Pillar I first" rule | **Decided as configurable:** Pillar I is the *recommended* starting intervention. The software enforces nothing irreversible unless the programme owner explicitly confirms the rule; prioritisation can be driven by assessment across all four pillars. Implemented as a policy flag (`pillar1_first: "recommend" | "enforce"`, default `recommend`). | 2 Dec 2026 | Programme lead | — (SOT-07) |
| **D-31** | Release roadmap | **Revised (S0 §6):** R1 Foundation, Engagement and Baseline (incl. readiness assessment, lightweight recommendation and action registers) · R2 Knowledge & Documentation Hub · R3 Learning Academy · R4 Institutional Implementation Management · R5 National Monitoring & Programme Intelligence. Releases may overlap. | 2 Dec 2026 | Programme lead | — |
| **D-32** | Mbarara demonstration milestone | **Added (S0 §7):** a demonstration milestone before the 16–18 December 2026 engagement at Mbarara RRH, synthetic data only, clearly labelled. See [MBARARA_DEMONSTRATION.md](../product/MBARARA_DEMONSTRATION.md). | 2 Dec 2026 | Programme lead | — |

### 3.2 Pending

| ID | Decision | Recommendation | Blocks | Approver |
|---|---|---|---|---|
| D-06 | Hosting jurisdiction and international transfers | Pending professional review. Build and demo on synthetic data only. | Real data, production | Programme lead + legal |
| D-09 | Final baseline instrument items and scale licences | Build against a labelled draft; M&E and pillar experts sign off v1.0.0. | Real data | M&E lead + pillar experts |
| D-10 | Composite index | None. No weights are invented (S0 D-04 condition). | — | M&E lead |
| D-11b | Final aggregation threshold and policy parameters | Provisional policy `agg-0.1-provisional`: min cell 5; secondary suppression; one breakdown dimension at a time; no free text. | Real data | Data governance + M&E review |
| D-13 | Individual tracking over time | Off. | — | M&E lead |
| D-14 | Retention | Proposal in DATA_GOVERNANCE §7, pending legal review. | Real data | Programme lead + legal |
| D-15 | Controller/processor roles; PDPO registration | Pending legal review. | Real data | Programme lead + legal |
| D-16 | Research ethics (REC, UNCST) | Pending. | Real data | Programme lead |
| D-21 | Headless CMS for R2 | Evaluate in R2; provisional recommendation: **Payload CMS** (TypeScript, Next.js-native, PostgreSQL, drafts/versions, field-level access control) as a separate `apps/cms`, with Astro reading published content at build time. Directus is the alternative. See SYSTEM_ARCHITECTURE §7.1. | R2 | Programme lead |
| D-22 | Wording of report recommendations and focus areas | Template wording needs M&E sign-off; no automated clinical interpretation. | Report release (real data) | M&E lead |
| D-24 | Ownership and maintenance after handover | Needed before production. | Production | Programme lead |
| D-25 | Institution types and client groups beyond the pilot (HC II, clinic, KCCA) | Supported in the data model; no pricing assumed. | — | Programme lead |
| D-26 | Readiness assessment content | Build a configurable checklist from S1 §9 (institutional readiness with documentary evidence) and S7 sheets; final items approved by the programme team. | Real use | Programme lead |
| D-27 | ODK form encryption | On for production; off for local/demo. | Production | M&E lead + DPO |
| D-28 | Leadership interview instrument | R1 data model supports it; content pending. | — | M&E lead |
| D-30 | **Demo-mode sign-in for the Mbarara demonstration** | Allow a role-switcher sign-in **only** when the database is synthetic-only and `NCCI_ENV=demo` or `local`; it is impossible to enable in production (startup assertion). Keycloak remains the real path. Needed because the demo laptop may not run Keycloak. | Mbarara demo | Programme lead |
| D-33 | Where the Mbarara demo runs | **Recommendation: on a presenter's laptop (local build, synthetic data, offline-capable)**; no internet deployment. A private, access-restricted staging URL needs separate approval. | Mbarara demo | Programme lead |
| D-34 | Institutional partner branding activation | Off until written authorisation for each partner (SHHMU, MoH etc.) is recorded. | — | Programme lead |
| D-35 | Hosting of the public website | **Decided, 2 December 2026, programme lead:** host the static public website (`apps/web`) on Netlify, building from the `main` branch of `qraft-Inc/ncci`; prepare `netlify.toml` and push to GitHub. **Scope: the static website only.** It collects no data, has no forms, and loads no trackers or third-party resources. The platform, ODK Central, Keycloak and the database stay undeployed; their production gates (DEPLOYMENT_PLAN §6) are unchanged. **Still open:** connecting the Netlify site and pointing `nccipartners.com` DNS at it, done by the programme team in their Netlify and DNS accounts; Netlify as a US-based processor must be reviewed before any form or personal data is added to the site (D-14). | Website go-live | Programme lead |
| D-36 | Website visual identity | **Decided, 2 December 2026, programme lead:** the NCCI Website Brand Guideline v1.0 (`docs/BRAND.md`) is the source of truth for the website's colours, type, spacing, components, imagery, voice and disclaimers. It replaces the earlier navy and teal tokens. Applied on branch `ui-ux-brand-refresh` (brief: `docs/design/UIUX_BRIEF.md`). **Still open:** the official logo, four-pillar circle and partner files (Q-12); consented photography; content for the pages not yet built (E1-04). | Website | Programme lead |
| D-37 | Publish the NCCI Master Concept Note (December 2026) on the public website | **Decided, 2 December 2026, programme lead:** publish the PDF exactly as supplied (18 pages, SHA-256 `a1ee1d75…cd009a`) on `/resources/`, self-hosted at `/resources/ncci-master-concept-note-december-2026.pdf`. Before publication the full text and images were reviewed: no prices, fee figures or personal data; the document states that no government approval or funding is implied. The programme lead confirmed that: (a) **written authorisation exists** for the State House Uganda and SHHMU logos printed on every page (**authorisation reference and date to be recorded here**); (b) the real candidate pilot hospitals in §13 (marked "proposed candidates") may be public; (c) it may be published although the four-pillar graphic on each page still labels Pillar II with the superseded name "Protection & Sustainable Work" and shows a ₹ sign in the Pillar III icon (OUT-09). This covers the PDF only: partner branding on the website itself stays off until D-34 records authorisation. | Website Resources | Programme lead |
| D-38 | Home-page partners section | **Decided, 2 December 2026, programme lead:** add a home-page section headed **"Prepared in consultation with"**, listing (1) institutional consultation: State House Health Monitoring Unit (logo strip from the concept note PDF) and the Ministry of Health; (2) the Care Economy Consortium and its members Qraft Academy, Teach Nations Uganda and the African Health Informatics Research Institute (AfHIRI). Roles are worded as in the concept note §12 and marked as proposed. **The section stays hidden** until each partner's written authorisation reference and date are recorded (D-34); the programme lead will send them. Logos still needed: Ministry of Health, Care Economy Consortium, Qraft Academy, Teach Nations Uganda, AfHIRI (shown by name until supplied). | Website home page | Programme lead |
| D-39 | No "pilot" on the website | **Decided, 9 December 2026, programme lead:** the public website must not use the word "pilot" anywhere, because it is not preferred language in health. Use "first phase", "initial implementation" or "phased". Enforced by a site test over every built page, stylesheet and script. The Master Concept Note PDF is published unmodified (D-37) and still uses the word internally; a revised PDF would need to come from the programme lead. Internal engineering documents are not changed by this decision. | Website | Programme lead |
| D-40 | Pillar lenses and guiding questions | **Decided, 10 December 2026, programme lead:** keep the official pillar names (SOT-01) and explain each with a lens, a practical aim, a plain-language focus and a guiding question: I. The person — Live well — "Am I well?"; II. The workplace — Work well — "Is my work environment decent?"; III. The livelihood — Live securely — "Can I sustain myself and my household?"; IV. The profession — Grow professionally — "Am I growing?". Stored in `packages/config/src/pillars.ts` (`lens`, `lensAim`, `focus`, `guidingQuestion`) and shown on the home page, the pillar hub and each pillar page. These are explanatory wording, not assessment items or scoring categories (D-09, rule 10). | Website, programme configuration | Programme lead |

## 4. Assumptions

| ID | Assumption | If wrong |
|---|---|---|
| A-01 | S1 and S0 override older documents; conflicts are logged in the source-of-truth register, not silently resolved. | — |
| A-02 | The four pillars are fixed (SOT-01). Codes `P1`–`P4` are stable; names come from shared config. | — |
| A-03 | NCCI has three core digital systems (A: Monitoring & Assessment, B: Learning Academy, C: Knowledge & Documentation Hub) plus a shared programme administration layer. They are enablers, not pillars. Healthcare technology is a cross-cutting workstream. | — |
| A-04 | No respondent is identifiable to any role. | Fundamental redesign. |
| A-05 | Census, not sample, by default; sampling plans may be configured later (S1 §9 allows either). | Adds sampling weights. |
| A-06 | English first; translations keep item codes. | — |
| A-07 | Users have mid-range Android phones and intermittent connectivity. | — |
| A-08 | All data in every environment is synthetic until governance gates pass. Real workforce data collection is **disabled in code** (S0 §10). | — |
| A-09 | Nothing is deployed to production. | — |
| A-10 | No HMIS, iHRIS, payroll or clinical integration; no patient data. | — |
| A-11 | The NCCI team enters engagement data; institutions submit expressions of interest via the website. | — |
| A-12 | SHHMU letters are issued by SHHMU; the platform only records references. | — |
| A-13 | Sprint 0 runs without Docker on the development machine; DB tests use PGlite (in-process PostgreSQL). Docker Compose files are provided and are verified where Docker is available. | Local services run via Compose. |

## 5. Open questions

| ID | Question | For | Needed by |
|---|---|---|---|
| **Q-01** | **Please supply the text of the original Master Development Brief prompt.** Only its Phase 0 instruction is available here. Likely missing requirements: later phase definitions and their acceptance gates; any non-functional targets (uptime, response times, concurrency); team, budget and timeline constraints; brand guidelines and logo assets; content inventory and owners for the website; detailed requirements for Systems B and C; reporting formats for SHHMU; integration targets. | Programme lead | Sprint 1 planning |
| Q-02 | Who is the M&E lead who signs off the instrument, scoring method and aggregation policy? | Programme lead | Before Mbarara |
| Q-03 | Is the KCCA 8-health-centre contract in scope for R1? | Programme lead | Sprint 2 |
| Q-04 | Which entity owns the platform and the `nccipartners.com` domain? | Programme lead | Production |
| Q-05 | Approved package and fee configurations to load (S4 values are reference only). | Programme lead | Before any real engagement use |
| Q-06 | Scope of SHHMU oversight views and how its independence is preserved (S6 governance point). | Programme lead / SHHMU | R5 |
| Q-07 | National helpline and facility support contacts for the closing screen. | Pillar I lead | Real data |
| Q-08 | Is the 30-day onboarding sprint tracked as checklist tasks? (Assumed yes, configurable.) | Programme lead | Sprint 2 |
| Q-09 | Which hospital KPIs, and when? (R5.) | M&E lead | R5 |
| Q-10 | Who edits public content after launch? (Affects R2 CMS.) | Programme lead | R2 |
| Q-11 | For Mbarara: who presents, on what device, with or without internet, and to which audience (leadership only, or also staff)? | Programme lead | 9 Dec 2026 |
| Q-12 | Is there an approved NCCI logo and brand asset set? The site currently uses a text monogram "NC". **Partly answered, 2 December 2026:** the programme lead supplied the official NCCI logo (stacked lockup on a white plate), now in `apps/web/src/assets/brand/logo.png`. Still needed: the official four-pillar circle, a reversed (white) logo if one exists, and any authorised partner files. | Programme lead | Mbarara |
