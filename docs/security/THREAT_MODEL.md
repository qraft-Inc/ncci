# Threat Model — NCCI Digital Ecosystem (Release 1)

| | |
|---|---|
| Status | **v0.2 (2 December 2026)** — updated after Phase 0 approval. Revisit before staging, before the Mbarara demo, and before any real data. |
| Date | 2 December 2026 |
| Method | Asset-centred, STRIDE per trust boundary, plus privacy threats (re-identification, coercion) |
| Related | [Architecture](../architecture/SYSTEM_ARCHITECTURE.md) · [Data governance](DATA_GOVERNANCE.md) · [Schema](../architecture/DATABASE_SCHEMA.md) |

## 1. What we protect

| Asset | Why it matters | Classification |
|---|---|---|
| A1 Raw survey answers (`assess.answer`) | Burnout, violence, financial stress. If traced, staff face retaliation and the programme loses trust. | Restricted — sensitive |
| A2 Respondent anonymity (the *ability* to link answers to a person) | Core design requirement (S2 §7). | Restricted — sensitive |
| A3 Facility-level results and reports | Could embarrass or harm a facility if leaked or misread as a ranking. | Confidential |
| A4 Engagement and commercial data (fees, budget lines, pipeline, non-participation reasons) | Commercial confidentiality; oversight/commerce separation (S1 §12). | Confidential — commercial |
| A5 Contact details of facility officials | Personal data under the DPPA 2019. | Restricted — personal |
| A6 Credentials, MFA secrets, ODK encryption key, DB passwords | Compromise gives access to everything above. | Secret |
| A7 Public website integrity | Defacement or false claims of government endorsement. | Public, integrity-critical |
| A8 Audit log | Evidence for accountability. | Confidential, integrity-critical |

## 2. Threat actors

| Actor | Motivation | Capability |
|---|---|---|
| T1 Curious or hostile manager at a facility | Find out who complained about violence or burnout | Legitimate facility-role login; knows staff, rosters and who was on shift |
| T2 Co-worker or enumerator | Gossip, retaliation | Physical proximity; may see a phone screen or tablet |
| T3 Insider at NCCI or a partner | Curiosity, commercial gain, pressure from a third party | Privileged roles, DB access |
| T4 External attacker | Data theft, ransomware, defacement | Internet-facing services |
| T5 Survey spammer | Skew results; discredit the programme | Public per-facility link |
| T6 Authority or third party demanding data | Legal compulsion, political pressure | Formal requests |
| T7 Supply-chain attacker | Compromise via an npm/Docker dependency | Malicious package |

## 3. Trust boundaries

1. Internet ↔ Caddy (public site, survey forms, platform, Keycloak).
2. Platform app ↔ database (`platform_app` role, no access to `assess`).
3. Worker ↔ ODK Central API ↔ database (`worker_*` roles).
4. NCCI staff ↔ privileged functions (export, raw-data reads, user admin).
5. Facility users ↔ their own scope.
6. Device ↔ ODK (offline cache on shared phones and tablets).

## 4. Threats and mitigations

Risk = Likelihood × Impact (H/M/L). **Residual** is the risk after the listed mitigations.

### 4.1 Re-identification of respondents (highest priority)

| ID | Threat | L | I | Mitigations | Residual |
|---|---|---|---|---|---|
| RI-1 | Small groups: a department with 3 respondents shows a score that the manager can attribute. | H | H | Primary suppression n<5 in the scoring job (DSH-02); suppressed cells store no value and no n; UI enforces again; tests with seeded small groups. | L |
| RI-2 | Differencing: total minus the shown departments reveals the hidden one (means × n). | H | H | Secondary suppression (D-11): ≥2 hidden cells and hidden total ≥5; n hidden for suppressed cells; property-based tests that no suppressed value can be derived from shown values. | L |
| RI-3 | Cross-dimension intersection: department × cadre × sex narrows to one person. | M | H | Only one breakdown dimension at a time in R1; no cross-tabs; banded profile categories; cadre categories merged where < 5. | L |
| RI-4 | Timing correlation: the response tracker shows "+1 in Maternity at 14:05" and the manager knows who was on break. | M | M | Tracker refreshes hourly; counts only; submission time stored as date only; departments under 5 staff are merged into "Other". | L–M (accepted; documented) |
| RI-5 | Metadata leakage: IP, device ID, GPS, ODK submitter or audit timestamps link a submission to a device or person. | M | H | Form has no `deviceid`, `phonenumber`, `start-geopoint`, `audit` metadata; the ingest strips everything not on an allow-list; Caddy access logs on `forms.` drop client IPs; the ODK Central nginx is configured without IP logging; automated test asserts no forbidden fields. | L |
| RI-6 | Stored distress flag: a computed WHO-5 "low" flag becomes a record about a person. | M | H | D-12: show contacts to everyone; no `calculate` for distress; if D-12(b), the field is dropped at ingest and tested. | L |
| RI-7 | Per-person links or QR codes. | L | H | Links and QR codes are per facility only (S2). The token identifies the facility. | L |
| RI-8 | Enumerator records who they interviewed alongside answers. | M | H | No respondent field in the form; enumerator training; the enumerator cannot view sent submissions (ODK Collect setting "delete after send"); app-user identity is dropped at ingest. | L–M |
| RI-9 | Rare profile combinations in the de-identified export (e.g. the only male midwife over 50). | M | H | Export restricted to analyst/admin with MFA, audited, expiring; profile bands coarsened in the export; export use governed by the data-sharing agreement. | M (accepted; governance-controlled) |

### 4.2 Coercion and misuse of results

| ID | Threat | L | I | Mitigations | Residual |
|---|---|---|---|---|---|
| CO-1 | A manager supervises completion ("fill it in here, in front of me"). | M | H | Self-complete on own phone is the default; consent screen says participation is voluntary and anonymous; enumerators are not facility managers; the focal person sees counts only. | M (organisational; trained) |
| CO-2 | Facility scores used to discipline staff or managers, or published as a league table. | M | H | Non-punitive clause (S3 cl. 12); no ranking UI; programme view sorted alphabetically; reports watermarked "Confidential"; publication only via the review workflow. | M |
| CO-3 | Oversight relationship pressures facilities to buy services (S1 §12, S6). | M | H | Oversight roles have no access to engagement/commercial data; "participation is voluntary" and the procurement sentence stay in all generated engagement documents. | L–M |

### 4.3 STRIDE on the platform

| ID | Category | Threat | Mitigations | Residual |
|---|---|---|---|---|
| S-1 | Spoofing | Phished NCCI admin credentials | Keycloak TOTP MFA required for privileged roles; short sessions; login rate-limiting and lockout; WebAuthn optional later. | L |
| S-2 | Spoofing | Fake NCCI site or emails using SHHMU branding | Single official domain (D-07); no government logos without authorisation (D-18); SPF/DKIM/DMARC on the domain. | M |
| T-1 | Tampering | Survey stuffing via the public link (T5) | Per-facility link valid only during the window; submission spike detection against staff in post; duplicate flagging; analyst quality review before scoring; report states the response rate vs staff in post (>100% is impossible and is flagged). No CAPTCHA that sends data to third parties. | M |
| T-2 | Tampering | Altering scores or reports after release | Reports store SHA-256; status workflow; audit hash chain; scores recomputed deterministically from answers with a scoring version. | L |
| R-1 | Repudiation | "I never exported that file" | Audit events for exports, downloads, raw reads, role grants; append-only. | L |
| I-1 | Information disclosure | IDOR: focal person changes a facility ID in the URL | Server-side scope checks on every query (`packages/authz`); RLS on analytics views; automated cross-scope tests for every route. | L |
| I-2 | Information disclosure | SQL injection or ORM misuse reaches `assess` | Parameterised queries (Drizzle); `platform_app` has no grant on `assess` at all. | L |
| I-3 | Information disclosure | Logs or error tracker capture answers or personal data | Structured logging with an allow-list of fields; no request bodies logged; error tracker scrubbing; no third-party analytics. | L |
| I-4 | Information disclosure | Backups stolen | Backups encrypted before leaving the host (age/restic); keys held separately; restore tested quarterly. | L |
| I-5 | Information disclosure | Lost or shared enumerator tablet | ODK Collect: delete after send; device PIN; app-user tokens revoked centrally; form encryption (D-27). | L–M |
| I-6 | Information disclosure | Shared phone retains a half-completed survey | Enketo/Web Forms offline cache cleared on submit; consent screen advises using a private device; no "save draft and return" for self-complete. | M |
| D-1 | Denial of service | Survey unavailable during the window | Offline-first form; queued submissions sync later; uptime monitoring; windows avoid maintenance. | L–M |
| E-1 | Elevation of privilege | A facility user grants themselves a wider scope | Only the NCCI programme admin can manage roles; role changes audited and alerted. | L |
| E-2 | Elevation of privilege | Vulnerable dependency (T7) | Lockfile; `npm audit` and Dependabot/Renovate; pinned Docker image digests; minimal images; SBOM. | M |

### 4.4 Legal and governance threats

| ID | Threat | Mitigations | Residual |
|---|---|---|---|
| G-1 | Cross-border transfer without a lawful basis (D-06) | No real data until legal advice and the DPIA; the storage location is named in consent text and data-sharing agreements. | Blocks production |
| G-2 | Compelled disclosure of raw data (T6) | Data minimisation; no identifiers, so nothing links to a person; retention limit (D-14); a documented request-handling procedure. | L |
| G-3 | Synthetic data mistaken for real findings | Every synthetic record is flagged; banner on every page and export; fictional facility names (D-19). | L |

## 5. Security requirements derived (checklist for the backlog)

1. MFA enforced for `ncci_admin`, `ncci_analyst`, `ncci_engagement` and `sys_admin`.
2. Every data-access function takes a scope context and is covered by a cross-scope negative test.
3. DB roles exactly as in SYSTEM_ARCHITECTURE §3.2; verified by an automated grants test.
4. Ingest allow-list with a test that fails if any non-allow-listed field appears.
5. Suppression tests: primary, secondary, complement; property-based derivability test.
6. Security headers: CSP (no inline scripts on platform pages), HSTS, frame-ancestors none, Referrer-Policy strict.
7. No third-party trackers, fonts or CDNs on the survey and platform. (The public site currently loads Google Fonts: self-host Lora before launch.)
8. Secrets via environment and secret files outside Git; `.env*` is in `.gitignore`.
9. Dependency scanning in CI; pinned image digests.
10. Encrypted, tested backups; incident response runbook with the PDPO notification step.

## 6. Review triggers

Re-run this model when: a new module is added (R2–R5); hosting is chosen (D-06); the instrument changes; a new role or client group is created; before the first real baseline.

## Additions in v0.2 (Phase 0 approval, S0 §8)

The small-cell threshold of 5 used throughout this document is **provisional** (aggregation policy `agg-0.1-provisional`, ADR-007). It is configurable, and every stored score records the policy version used.

| ID | Threat | L | I | Mitigations | Residual |
|---|---|---|---|---|---|
| RI-10 | **Repeated filtering:** a user varies filters (date, department, cadre) and compares the results to isolate a person. | M | H | Dashboards offer only **precomputed** breakdowns from the scoring job, never ad-hoc filters. One dimension at a time, with a minimum number of groups per breakdown. Per-user query budget per wave, with audit and alerting (ADR-007). | L |
| RI-11 | **Cross-tabulation:** department × cadre × sex narrows to one person. | M | H | `maxBreakdownDimensions = 1`. `allowedDimensions` is limited to department and cadre in the provisional policy. | L |
| RI-12 | **Differencing across waves or overlapping groups:** subtracting one published figure from another. | M | H | Secondary suppression. n is hidden for suppressed cells. Every wave being compared uses the same policy version. Comparison views (R5) re-check suppression on both sides. | L–M |
| RI-13 | **Invitation tokens** reused or guessed to submit to the wrong facility, or linked to a person. | L | M | A 128-bit random token per facility-wave (never per person) that expires when the window closes. Ingest validates it against the facility field. | L |
| RI-14 | **Free text** identifies a respondent. | M | H | No free-text items: policy `allowFreeText = false`, enforced by the form linter. Ingest quarantines unknown fields. | L |
| RI-15 | **ODK metadata** (device ID, instance timestamps, submitter, location) re-identifies a respondent. | M | H | The form linter rejects these metadata fields. Ingest maps an allow-list only and coarsens dates to day. See ODK_INTEGRATION.md. | L |
| CO-4 | **Fabricated statistics attached to a real hospital** (for example, a demo screenshot of "Mbarara RRH" results). | M | H | Fictional synthetic institutions only (D-19). The candidate register is structurally isolated from statistics (tested). Demonstration banners. | L |
| S-3 | **Demo-mode sign-in** reaches a real environment. | L | H | The role-switcher works only when `NCCI_ENV` is `local` or `demo` **and** the database is synthetic-only (DB trigger plus startup assertion). Production refuses synthetic rows, so both conditions cannot hold there (D-30, pending). | L |
| I-7 | **Demo laptop lost** at the Mbarara event. | M | L | It holds synthetic data only and no real credentials. Full-disk encryption on the laptop is recommended. | L |
| I-8 | **ODK Central or admin consoles exposed** to the internet. | L | H | Private network, VPN or SSH tunnel, or an allow-list, plus MFA (ADR-006). Only the survey paths are proxied publicly. | L |
| E-3 | **Oversight privileges linked to purchasing** (perceived coercion). | M | H | `oversight_viewer` has no commercial permissions and cannot be combined with engagement roles (tested in `@ncci/authz`). | L |
| G-4 | **Real data collected before governance approval.** | L | H | A DB trigger blocks non-synthetic windows unless the environment is production, all gates G1–G10 have passed (recorded by two people) and the policy flag is on (tested). | L |

Note: tests and demo laptops use PGlite (PostgreSQL in WebAssembly). It enforces the same roles, grants, RLS and triggers as PostgreSQL 16, but it is not a production engine.
