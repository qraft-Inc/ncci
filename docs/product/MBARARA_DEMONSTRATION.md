# Milestone M0 — Mbarara Demonstration

| | |
|---|---|
| Status | **Planned — v0.1 (2 December 2026)** |
| Event | NCCI workforce capacity-strengthening engagement, Mbarara Regional Referral Hospital, **16–18 December 2026** |
| Demo-ready date | **Monday 14 December 2026** (rehearsal on 15 December) |
| Audience | Hospital leadership and relevant stakeholders (Q-11) |
| Data | **Synthetic only.** Fictional institutions. Every screen and printout labelled "Demonstration — synthetic data — illustrative results". |
| Related | [PRD](PRD.md) §7 · [MVP scope](MVP_SCOPE.md) · [Feature status](FEATURE_STATUS.md) · Decisions D-30, D-33 |

## 1. Objective

Show hospital leadership how the NCCI digital ecosystem supports the cycle (Monitor → Assess → Diagnose → Recommend → Implement → Develop → Follow up → Document → Scale), using a fictional regional referral hospital. Nothing shown is a finding about Mbarara RRH or any real institution.

## 2. Ground rules (non-negotiable)

1. No real workforce data is collected at or after the demonstration. The questionnaire shown is a **preview that stores nothing**.
2. Mbarara RRH appears only as a candidate in the institutional candidate register, never next to statistics. The demo hospital is **"Demo Regional Referral Hospital A"**.
3. No security shortcut that could carry over to production. Demo-mode sign-in (D-30) only works when the database is synthetic-only and `NCCI_ENV` is `local` or `demo`.
4. No internet deployment unless D-33 approves a private, access-restricted staging URL. Default: runs on the presenter's laptop, offline-capable.
5. No fabricated stories, impact claims or course content. Previews show *structure*, labelled "illustrative".
6. The draft questionnaire is labelled "Draft — not validated; for discussion".

## 3. Scope and feasibility

Effort assumes the current pace (one developer with AI assistance), Sprint 0 completing 2–4 December, and the demo sprint 7–14 December.

| # | Item (S0 §7) | What is shown | Feasibility by 14 Dec | Priority |
|---|---|---|---|---|
| 1 | Professional NCCI public website | Revised home, About, Pillars + 4 pillar pages, How It Works, For Institutions, Digital Ecosystem, Contact | **High** | Must |
| 2 | Correct four pillars | From `packages/config`; Pillar II "Decent Work & Social Protection" | **High** (done in Sprint 0) | Must |
| 3 | Participation and expression-of-interest workflow | Website form → platform intake → engagement officer converts it to a candidate engagement → pipeline board | **High** | Must |
| 4 | Institutional readiness assessment | Configurable checklist filled in for the demo hospital; summary by pillar and area (counts, no weights) | **Medium–High** | Must |
| 5 | Workforce baseline questionnaire | Draft instrument rendered as a mobile web **preview** (stores nothing), plus a QR code to open it on a phone; ODK Central shown as the real collection engine via screenshots/architecture slide | **Medium** (preview renderer); live ODK **not** by 14 Dec | Must (preview) |
| 6 | Illustrative four-pillar dashboard | Demo hospital: four indices with n and CI, response rate, weakest items, a department breakdown with suppressed cells, readiness summary | **High** | Must |
| 7 | Sample assessment report | Print-styled report page → PDF via the browser ("Save as PDF"); watermarked "Illustrative — synthetic data" | **Medium–High** | Must |
| 8 | Basic recommendation and action register | Recommendations linked to findings; actions with owner role, due date, status | **High** | Must |
| 9 | Programme documentation preview | Knowledge Hub page structure (publications, resources, implementation updates) with placeholder cards labelled "illustrative layout" | **High** (static) | Should |
| 10 | Learning Academy preview | Static page: four pillar course categories from S1's *proposed* catalogue; "proposed — not yet available"; no fabricated lessons | **High** (static) | Could |

**Proposed working vertical slice if time runs short** (in this order): 2 → 1 → 6 → 8 → 7 → 3 → 4 → 5 (preview) → 9 → 10. The minimum credible demo is items 1, 2, 6, 7 and 8: website, pillars, dashboard, report and action register on one fictional hospital.

## 4. Demo script (about 20 minutes)

1. **Website** (3 min): the programme, the four pillars, the three digital systems, the participation journey.
2. **Expression of interest** (2 min): submit the form → it appears in the engagement pipeline.
3. **Readiness** (3 min): the demo hospital's readiness checklist and summary.
4. **Questionnaire preview** (3 min): scan the QR code; consent screen; a few items; closing screen with support information shown to everyone. "Draft — not validated."
5. **Dashboard** (4 min): four pillar indices, response rate, weakest items, suppression ("fewer than 5 responses") and why it protects staff.
6. **Report and actions** (4 min): from findings to recommendations to actions with owners; download the illustrative report.
7. **What comes next** (1 min): Knowledge Hub and Learning Academy previews; governance gates before any real data.

## 5. Demo readiness checklist

- [ ] Demo laptop: Node 22, repository at a tagged commit `demo/mbarara-2026-12`, synthetic database seeded, runs without internet.
- [ ] Backup: a second laptop, and a screen recording of the full script.
- [ ] Every page shows the demonstration banner; printed report watermarked.
- [ ] No candidate-register page shown next to dashboards.
- [ ] Questionnaire preview verified to send no network requests on submit.
- [ ] Programme lead rehearsal sign-off on 15 December.

## 6. Decisions needed for M0

| ID | Question | Recommendation |
|---|---|---|
| D-30 | Demo-mode role-switcher sign-in on a synthetic-only laptop | Approve, with the safeguards in §2.3 |
| D-33 | Where the demo runs | The presenter's laptop; no public URL |
| Q-11 | Presenter, device, internet availability, audience | Needed by 9 December |
| Q-12 | Approved NCCI logo and brand assets | Needed by 9 December; otherwise the current text monogram is used |
