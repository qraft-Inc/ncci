# Acceptance Criteria — Release 1

| | |
|---|---|
| Status | **v0.2 — revised after Phase 0 approval (2 December 2026)** |
| Date | 2 December 2026 |
| Related | [PRD](PRD.md) · [Backlog](IMPLEMENTATION_BACKLOG.md) · [Journeys](USER_JOURNEYS.md) |

All criteria are verified on **synthetic data** in staging unless stated. "Automated" means a test in CI; "Manual" means a recorded check during UAT (E9-08). The criteria in §5 come from the Baseline Tool Developer Guide (S2 §9) and are release blockers.

## 1. Public website (E2)

| ID | Criterion | Verify |
|---|---|---|
| AC-WEB-01 | Every link in the primary and footer navigation returns 200 with real content (no placeholder pages), and the 404 page works. | Automated (link check) |
| AC-WEB-02 | Pillar names and descriptions on all pages come from `packages/config`; changing a pillar's display name in config changes it everywhere after a rebuild. | Automated |
| AC-WEB-03 | The four pillars appear exactly as SOT-01 (I. Wellbeing & Mental Resilience; II. Decent Work & Social Protection; III. Socio-Economic Wellbeing & Security; IV. Professional Growth, Leadership & Innovation) on every page; no page uses "Protection & Sustainable Work"; no fifth pillar; Pillar I is described as the recommended starting point, not a mandatory sequence; no fixed 3/2/1-day arrangement by level is presented. | Automated (text scan) + manual |
| AC-WEB-04 | No page says or implies government approval, endorsement or funding, or presents NCCI as a government department; roles, facility names and figures carry "proposed", "candidate" or "indicative" labels; "Republic of Uganda" is absent; partner branding renders only when activated in config with an authorisation reference (SOT-10). | Automated (text scan) + editorial review |
| AC-WEB-05 | No prices appear on the public site. | Automated (text scan for "UGX") |
| AC-WEB-06 | All pages pass axe with zero serious/critical violations; keyboard-only navigation works including the mobile menu; the skip link works. | Automated + manual |
| AC-WEB-07 | Lighthouse mobile performance ≥ 90 and accessibility ≥ 95 on Home, Pillars and For Facilities; the home page transfers < 200 KB excluding fonts. | Automated |
| AC-WEB-08 | No third-party requests (fonts, analytics, CDNs) from any page. | Automated (request log) |
| AC-WEB-09 | The contact form, submitted with valid data and JavaScript disabled, creates one `intake.message` and shows a confirmation; invalid data shows field errors; the honeypot rejects bots; more than 5 submissions per minute from one client are rate-limited without storing the IP. | Automated |

## 2. Platform foundation (E0, E1, E3)

| ID | Criterion | Verify |
|---|---|---|
| AC-PLT-01 | Users with `ncci_admin`, `ncci_analyst`, `ncci_engagement` or `sys_admin` cannot reach any platform page without completing TOTP MFA. | Automated (e2e) |
| AC-PLT-02 | For every platform route and API, a user scoped to facility A receives 404 for facility B's resources. | Automated (generated cross-scope suite) |
| AC-PLT-03 | The `platform_app` DB role cannot SELECT from any `assess` table (grants test fails otherwise). | Automated |
| AC-PLT-04 | No column named or matching the forbidden list (DATABASE_SCHEMA §1) exists in `assess` or `analytics`. | Automated |
| AC-PLT-05 | Sign-in, role grant, scope change, report download, export creation and raw-data read each produce exactly one audit event with actor, action, object and time; UPDATE and DELETE on `audit.event` fail; tampering with any row breaks the hash chain verification. | Automated |
| AC-PLT-06 | The synthetic generator with the same seed produces identical data; every generated row has `is_synthetic = true`; every page and export shows the synthetic banner. | Automated |
| AC-PLT-07 | Staging refuses to start if any non-synthetic row exists in tables that carry the flag. | Automated |
| AC-PLT-08 | Facility levels NRH, RRH, GH, HC IV, HC III, HC II and clinic can be assigned; a facility can belong to a client group. | Automated |
| AC-PLT-09 | The institutional candidate register holds the SOT-16 candidates and has no foreign key to, or join path with, any table holding scores, readiness results or actions; synthetic institutions use fictional names only (no candidate name appears in synthetic data). | Automated |
| AC-PLT-10 | Opening a non-synthetic assessment window fails unless every governance gate is recorded as passed and the environment is `production`. | Automated (DB) |
| AC-PLT-11 | The canonical site URL is `https://nccipartners.com`; no `ncci-uganda.org` reference remains in the repository. | Automated |

## 3. Engagement workflow (E4)

| ID | Criterion | Verify |
|---|---|---|
| AC-ENG-01 | An engagement can move through every configured stage (default SOT-08 journey); each transition stores date, user and note; required stage fields are enforced; an admin can add, rename and reorder stages without code changes. | Automated |
| AC-ENG-02 | Moving to Declined, Paused or Withdrawn requires a reason; the reasons appear on the pipeline dashboard. | Automated |
| AC-ENG-03 | With `pillar1First = "recommend"` (default), a plan that starts with another pillar is accepted and shows a recommendation notice; with `"enforce"` it is rejected. The policy is configuration, not code. | Automated |
| AC-ENG-04 | No fee is shown unless a fee schedule version is explicitly active and selected; fees are versioned (editing creates a new version); every displayed fee is labelled "indicative — subject to the institution's own approval and procurement"; no engagement action creates a commitment automatically. | Automated |
| AC-ENG-05 | Delivery packages (2-, 3-, 5-day, shift-based, action planning, follow-up, continuous learning, quarterly review) are configurable; none is tied to facility level in code. | Automated |
| AC-ENG-06 | A baseline window cannot be opened for a facility unless the agreement, data-sharing agreement and access matrix dates are recorded; the error names the missing item. | Automated |
| AC-ENG-07 | `facility_*`, `group_viewer` and `oversight_viewer` users cannot reach any engagement page, fee or budget-line data (404). | Automated |
| AC-ENG-08 | The pipeline dashboard counts match the underlying records for the synthetic data set. | Automated |

## 4. Baseline instrument and collection (E5)

| ID | Criterion | Verify |
|---|---|---|
| AC-ASM-01 | The XLSForm has blocks A–F in order (Consent, Profile, P1, P4, P2, P3); every item has a unique code in the form `P[1-4]_[SCALE]_[nn]` or `PROF_*`/`CONS_*`, with metadata. | Automated (form lint) |
| AC-ASM-02 | Answering "No" to consent ends the form and creates no submission on the server. | Automated (ODK e2e) |
| AC-ASM-03 | The form contains no `deviceid`, `subscriberid`, `simserial`, `phonenumber`, `username`, `email`, `audit`, `geopoint` or `start-geopoint` fields and no free-text items. | Automated (form lint) |
| AC-ASM-04 | Sensitive items offer "Prefer not to say"; numeric items enforce ranges (e.g. shift hours 0–36). | Automated |
| AC-ASM-05 | The department list in the form is the facility's own list, selected by the facility parameter in the link. | Automated |
| AC-ASM-06 | The closing screen shows approved support information to **every** respondent regardless of answers; the form has no distress `calculate`; no alert is generated (SOT-09). | Automated |
| AC-ASM-07 | Published instrument versions and their items cannot be edited. | Automated |
| AC-ASM-08 | The enumerator cannot view or edit a submission after sending. | Manual (device) |

## 5. Baseline tool v1 criteria from S2 §9 (release blockers)

| ID | Criterion | Verify |
|---|---|---|
| AC-S2-01 | The survey works fully offline on a mid-range Android phone and syncs without loss once back online (100 synthetic submissions queued offline → 100 ingested, 0 duplicates). | Manual (device) + automated count |
| AC-S2-02 | Median completion time ≤ 20 minutes in the pilot. *Measured during the real pilot round (post-R1). In R1, verified by timed walkthroughs with 5 testers using the draft instrument.* | Manual |
| AC-S2-03 | Every pillar score matches a hand calculation: a fixture of at least 20 synthetic respondents, hand-calculated in a spreadsheet signed off by the M&E lead, matches the scoring output to 0.1 points. | Automated |
| AC-S2-04 | No dashboard or export shows a figure based on fewer than the active policy's `minCellSize` (provisionally 5), tested with seeded small groups (sizes 1, 2, 4, 5, 6) and repeated with a policy of 10 to prove the threshold is configuration. | Automated |
| AC-S2-05 | No identifying field exists in the database or exports, confirmed by a privacy review (E9-07) and AC-PLT-04. | Automated + review |
| AC-S2-06 | A facility's baseline PDF is produced within 48 hours of its survey window closing (in R1: generation completes in under 5 minutes after scoring for a facility of 800 synthetic respondents). | Automated (timed) |
| AC-S2-07 | Role scoping: a focal person cannot reach another facility's data (AC-PLT-02). | Automated |

## 6. Ingestion, scoring and disclosure control (E6)

| ID | Criterion | Verify |
|---|---|---|
| AC-SCR-01 | Ingest persists only allow-listed fields; injecting extra metadata (IP, device ID, submitter, GPS) into a test submission results in none of it being stored. | Automated |
| AC-SCR-02 | Re-running sync over the same submissions produces no duplicates (idempotent on the instance UUID). | Automated |
| AC-SCR-03 | Scales with < 80% of items answered are excluded for that respondent; "Prefer not to say" counts as missing. | Automated |
| AC-SCR-04 | Reverse-scored items are reversed (e.g. a burnout item at maximum yields 0). | Automated |
| AC-SCR-05 | WHO-5 standard score (raw × 4) and CBI means are stored alongside the indices. | Automated |
| AC-SCR-06 | Secondary suppression: in any breakdown with at least one suppressed cell, at least two cells are suppressed and their combined n ≥ 5; a property-based test over 10,000 random breakdowns finds no case where a suppressed value can be derived from the shown values and the total. | Automated |
| AC-SCR-07 | Suppressed rows have NULL value, CI and n (DB check constraint). | Automated |
| AC-SCR-08 | Scoring the same answers twice with the same scoring version yields identical output. | Automated |

## 7. Dashboards (E7)

| ID | Criterion | Verify |
|---|---|---|
| AC-DSH-01 | The facility dashboard shows the four pillar indices with n and 95% CI, the response rate vs staff in post, the five weakest items, breakdowns (one dimension at a time) and change from the previous round, where one exists. | Automated + manual |
| AC-DSH-02 | Suppressed cells display "fewer than 5 responses" and no number anywhere (text, tooltip, table, page source, API response). | Automated |
| AC-DSH-03 | The response tracker shows counts and staff numbers by department and no scores; it updates within one hour of ingest. | Automated |
| AC-DSH-04 | The programme view lists facilities alphabetically by default; there is no "rank" column or sort-by-score default. | Automated |
| AC-DSH-05 | A group viewer sees exactly the facilities in their client group. | Automated |
| AC-DSH-06 | Every chart has an equivalent data table; charts are distinguishable without colour. | Manual + axe |
| AC-DSH-07 | The facility dashboard is usable at 360 px width, with first meaningful paint < 3 s on throttled 3G. | Automated (Lighthouse) |
| AC-DSH-08 | No dashboard query reads `assess` (verified by DB role and query logging in test). | Automated |

## 8. Reports and exports (E8)

| ID | Criterion | Verify |
|---|---|---|
| AC-RPT-01 | The baseline PDF includes: summary; response rate and limitations; four pillar indices with n and CI; five weakest items; suppressed breakdowns; focus areas per the approved wording (D-22); methodology; confidentiality statement; synthetic banner where applicable. | Manual + snapshot |
| AC-RPT-02 | Every figure in the PDF equals the dashboard figure for the same facility and wave. | Automated |
| AC-RPT-03 | Every page carries the watermark (facility, wave, version, generated time, "Confidential"); the stored SHA-256 matches the file. | Automated |
| AC-RPT-04 | Facility roles see only Released reports; the generator cannot release their own report; each download creates an audit event. | Automated |
| AC-RPT-05 | The de-identified export contains no forbidden fields, uses coarsened profile bands, includes a codebook built from `assess.item`, requires an MFA re-prompt, is audited and expires after 7 days. | Automated |

## 8a. Readiness, recommendations and actions (R1)

| ID | Criterion | Verify |
|---|---|---|
| AC-RDY-01 | Readiness checklist items come from a versioned configuration; statuses (in place / partial / not in place / unknown) are recorded per item; the summary shows counts by pillar and area with no computed weighted score. | Automated |
| AC-RDY-02 | Facility leadership sees only its own institution's readiness record. | Automated |
| AC-IMP-01 | A recommendation can be linked to a finding (pillar index, weakest item or readiness item), given a human-set priority and moved through proposed → agreed → declined. | Automated |
| AC-IMP-02 | An action belongs to a recommendation and records owner role/title (no staff ID field exists), due date, optional cost, status and verification note; overdue actions are flagged. | Automated |
| AC-IMP-03 | The system never generates recommendation text automatically; weakest pillars and items are shown only as prompts. | Manual + code review |
| AC-IMP-04 | Recommendation and action status appears on the facility dashboard and in the report. | Automated |

## 8b. Mbarara demonstration (M0)

| ID | Criterion | Verify |
|---|---|---|
| AC-M0-01 | Every demo page and the printed report show "Demonstration — synthetic data — illustrative results". | Automated |
| AC-M0-02 | The questionnaire preview makes no network request on submit and stores nothing (browser storage included). | Automated |
| AC-M0-03 | Demo-mode sign-in is unavailable when `NCCI_ENV=production` or any non-synthetic row exists. | Automated |
| AC-M0-04 | The demo runs end to end with networking disabled on the demo laptop. | Manual rehearsal |
| AC-M0-05 | No real institution name appears on any page that shows scores, readiness, recommendations or actions. | Automated |

## 9. Non-functional (E9)

| ID | Criterion | Verify |
|---|---|---|
| AC-NFR-01 | Internal security review completed against THREAT_MODEL §5, with no open high or critical findings. | Review record |
| AC-NFR-02 | WCAG 2.2 AA audit of survey, dashboards and reports, with no open serious issues. | Audit record |
| AC-NFR-03 | Staging backup restored successfully to a clean host; the restore time is recorded. | Manual |
| AC-NFR-04 | Logs contain no request bodies, answer values or personal data (log sampling review). | Manual + automated grep |
| AC-NFR-05 | CI blocks merge on failing tests, high-severity vulnerabilities or detected secrets. | Automated |
| AC-NFR-06 | The runbooks in E9-06 are executed by someone other than the author on staging. | Manual |

## 10. Release acceptance

R1 is accepted when all criteria in §1–§9 pass (AC-S2-02 by walkthrough, as noted) and the programme lead signs off the UAT of journeys J1–J9. Acceptance authorises neither production deployment nor real data collection; see DEPLOYMENT_PLAN §6 and DATA_GOVERNANCE §9.
