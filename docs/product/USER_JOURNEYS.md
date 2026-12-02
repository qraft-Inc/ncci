# User Journeys — Release 1

| | |
|---|---|
| Status | **Draft v0.1 — for review** |
| Date | 2 December 2026 |
| Related | [PRD](PRD.md) · [Roles](USER_ROLES_AND_PERMISSIONS.md) · [Acceptance criteria](ACCEPTANCE_CRITERIA.md) |

Each journey lists steps, the system's response, and the requirement IDs it covers. All examples use **synthetic** facilities (D-19).

## J1. Hospital leader learns about NCCI (public website)

**Persona:** Medical superintendent of a general hospital, on a phone, mid-afternoon, 3G.

| # | Step | System | Req |
|---|---|---|---|
| 1 | Opens the link from the SHHMU letter or a search. | Home page loads quickly with no JavaScript needed. Clear statement: proposed five-year programme, pilot-first, voluntary. | WEB-01, WEB-03, WEB-06 |
| 2 | Reads "The four pillars", then the Pillar 1 page. | Pillar pages from shared config; quarter order shown (P1 → P4 → P2 → P3). | WEB-02 |
| 3 | Opens "For facilities". | Participation pathway: briefing → readiness → agreement → Q1 baseline; delivery days by level; what the hospital provides; "subject to your own approval and procurement procedures". No prices (S6). | WEB-01 |
| 4 | Submits the "Request a briefing" form. | Confirmation page; privacy notice; record in `intake.message`; engagement officer notified. | WEB-04 |

**Edge cases:** the form is submitted twice (deduplicated); JavaScript is disabled (the form still works as a plain POST).

## J2. Engagement officer takes a facility from candidate to signed agreement

**Persona:** NCCI engagement officer, laptop, MFA.

```mermaid
stateDiagram-v2
  [*] --> Candidate
  Candidate --> InvitationIssued: SHHMU letter ref + date recorded
  InvitationIssued --> BriefingScheduled
  BriefingScheduled --> BriefingHeld
  BriefingHeld --> Readiness: readiness record started
  Readiness --> DataArrangements: readiness complete
  DataArrangements --> AgreementSigned: DSA + access matrix + signed APA
  AgreementSigned --> Onboarding
  Onboarding --> BaselineOpen: admin opens wave (gate passes)
  BaselineOpen --> BaselineClosed
  BaselineClosed --> ReportDelivered
  ReportDelivered --> ValidationAgreed
  Candidate --> Declined
  InvitationIssued --> Declined
  BriefingHeld --> Declined
  Readiness --> Paused
  Paused --> Readiness
  AgreementSigned --> Withdrawn
```

| # | Step | System | Req |
|---|---|---|---|
| 1 | Creates or opens a candidate facility (level, owner, district). | Facility record with `pilot_status = candidate`. | PLT-04 |
| 2 | Records "Invitation issued": SHHMU letter reference, date, addressee (ED / MS / DHO by level per S6). | Stage event saved; follow-up date proposed (letter states a follow-up date). | ENG-01, ENG-02 |
| 3 | Schedules and records the 45-minute briefing. | Meeting record; next action. | ENG-01 |
| 4 | Runs the readiness assessment with the focal person over 1–2 weeks: profile, checklist, cohorts A/B/C, module commitment, focal team, budget lines. | Validation: P1 must be first; night-shift rest rule confirmed; fee looked up by level and module count. | ENG-04 |
| 5 | Generates draft Schedules A–D. | A document marked "Draft — subject to legal review"; consistent with the readiness data. | ENG-05 |
| 6 | Records the data-sharing agreement and the access matrix. | Gate fields set. | ENG-07 |
| 7 | Records the signed agreement (reference, dates, modules, fee; uploads the signed PDF). | Stage → Agreement signed; facility users can now be invited. | ENG-06 |
| 8 | Works through the 30-day onboarding checklist. | Week 1–4 tasks with dates. | ENG-08 |
| 9 | Views the pipeline dashboard. | Counts by stage, time in stage, overdue follow-ups, decline reasons. | ENG-09 |

**Edge cases:** the facility declines at any stage (reason required); a pause and resume; HC III with no fee row (warning, Q-05); a stage moved backwards (allowed for admin, with a note).

## J3. Admin opens a baseline round for a facility

**Persona:** NCCI programme admin (M&E lead).

| # | Step | System | Req |
|---|---|---|---|
| 1 | Publishes the instrument version (draft `0.1.0-draft` in R1). | Item metadata imported from the XLSForm; version locked. | ASM-01, ASM-02, ASM-12 |
| 2 | Creates the wave "Baseline 2027" with the instrument version. | Wave record. | ASM-10 |
| 3 | Schedules a 2–3 week window for the facility. | **Blocked** unless the agreement, data-sharing agreement and access matrix are recorded; the message names the missing item. | ENG-07, ASM-10 |
| 4 | Opens the window. | Per-facility link and QR poster generated; enumerator app users assigned. | ASM-05 |

## J4. Nurse completes the survey on their own phone during a night shift

**Persona:** Enrolled nurse, Android phone, no data bundle at 02:00.

| # | Step | System | Req |
|---|---|---|---|
| 1 | Scans the QR poster in the staff room earlier while on Wi-Fi. | Form loads and caches. | ASM-05 |
| 2 | Opens it later offline. Reads the consent screen (purpose, voluntary, anonymous, who sees grouped results, where data is stored, ~15–20 min). | — | ASM-03 |
| 3 | Taps "Yes". Picks department (from this facility's list), cadre band, years-of-service band, etc. | Banded single-select only; "Prefer not to say" on sensitive items. | ASM-04, ASM-07 |
| 4 | Answers Pillar 1, 4, 2, 3 blocks. | Range checks (e.g. shift hours 0–36). | ASM-01 |
| 5 | Submits. | Queued offline; closing screen shows support contacts (facility counsellor, national helpline). Nothing computed about the respondent is stored. | ASM-08, D-12 |
| 6 | Phone reconnects in the morning. | Submission syncs; no IP or device data reaches the platform. | ASM-06 |

**Alternative:** the nurse taps "No" at consent → thank-you screen; nothing is submitted.

## J5. Enumerator-assisted interview

**Persona:** Enumerator with a tablet at a Health Centre IV.

| # | Step | System | Req |
|---|---|---|---|
| 1 | Opens ODK Collect (facility pre-assigned), starts a new form for a porter without a smartphone. | Same form; mode = enumerator. | ASM-05 |
| 2 | Reads questions aloud in private; records answers. | No respondent field exists. | THREAT RI-8 |
| 3 | Sends. | The submission is deleted from the tablet after sending; the enumerator cannot reopen it. | ASM-05 |
| 4 | Syncs at the end of the day on Wi-Fi. | Daily sync. | ASM-11 |

## J6. Focal person tracks response rates

**Persona:** Facility focal person (HR officer), phone.

| # | Step | System | Req |
|---|---|---|---|
| 1 | Signs in. | Sees only their facility. | PLT-02 |
| 2 | Completes the facility profile (establishment vs in post by cadre, shift system, services). | Saved against this round. | ASM-09 |
| 3 | Opens the response tracker. | Responses vs staff count by department, updated hourly; overall rate vs the 70% target; **no scores**. | DSH-05 |
| 4 | Downloads QR posters for wards with low response. | PDF poster per facility (not per ward or person). | ASM-05 |

## J7. Analyst scores the round and releases the report

**Persona:** M&E analyst, then M&E lead.

| # | Step | System | Req |
|---|---|---|---|
| 1 | After the window closes, reviews quality flags (duplicates, speeders, response rate > 100%). | Quality screen; excluded submissions recorded with reasons. | ASM-11 |
| 2 | Runs scoring. | Indices with n and CI; suppression applied in stored data. | DSH-01, DSH-02 |
| 3 | Checks the dashboard. | Same numbers as the report will show. | DSH-04 |
| 4 | Generates the report. | PDF, watermarked, status Draft. | RPT-01, RPT-04 |
| 5 | M&E lead reviews and releases it. | Facility roles can now download; audit records the release. | RPT-03 |
| 6 | Analyst downloads the de-identified dataset for programme analysis. | CSV/XLSX + codebook; MFA re-prompt; audited; expires in 7 days. | RPT-05 |

## J8. Facility leadership reads results

**Persona:** Executive director of a (synthetic) regional referral hospital.

| # | Step | System | Req |
|---|---|---|---|
| 1 | Signs in. | Facility dashboard: four pillar indices with n and CI; response rate; five weakest items; department/cadre breakdowns with "fewer than 5 responses" where suppressed. | DSH-04 |
| 2 | Downloads the released baseline report for the senior management meeting. | Watermarked PDF; download audited. | RPT-01, RPT-04 |
| 3 | Tries to open another facility's URL. | 404 (not 403, to avoid confirming existence); audit event. | PLT-02 |

## J9. Client group viewer (e.g. KCCA)

| # | Step | System | Req |
|---|---|---|---|
| 1 | Signs in with MFA. | Group view: own facilities side by side, alphabetical; filter by level; trend across rounds. | DSH-07 |
| 2 | Opens one facility. | Same facility dashboard as leadership. | DSH-04 |

## J10. Later releases (outline only)

- **R2:** facility leadership agrees 3–5 priorities at the validation workshop → action register with owner, due date, cost and verification → quarterly scorecard → midline/endline comparison.
- **R3:** focal person submits activity evidence → technical verification → privacy review → publication on the Knowledge Hub.
- **R4:** staff member signs in to the Learning Academy with the same identity → completes a P1 micro-course → facility dashboard shows aggregate completion (full/partial/incomplete).
