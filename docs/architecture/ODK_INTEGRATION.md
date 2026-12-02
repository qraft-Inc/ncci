# ODK Central Integration — Architecture, Security, Sync and Data Lifecycle

| | |
|---|---|
| Status | **Accepted design — v0.1 (2 December 2026).** Implementation from Sprint 2. Real collection disabled until governance gates pass. |
| Decision | D-03 / [ADR-002](../decisions/adr/ADR-002-odk-central.md) |
| Related | [Architecture](SYSTEM_ARCHITECTURE.md) · [Schema](DATABASE_SCHEMA.md) §7 · [Threat model](../security/THREAT_MODEL.md) §4.1 · [Data governance](../security/DATA_GOVERNANCE.md) |

## 1. Components

```mermaid
flowchart LR
  subgraph Respondents
    P[Own phone<br/>browser]
    T[Enumerator tablet<br/>ODK Collect]
  end
  subgraph Edge["Reverse proxy (assess.nccipartners.com)"]
    S["/s/{facilityToken} → ODK Web Forms<br/>no client-IP logging"]
    C["/odk-collect/* → Central OpenRosa API<br/>app-user tokens"]
  end
  subgraph Private["Private network"]
    O[ODK Central<br/>(Docker stack)]
    ODB[(ODK Postgres)]
    W[Worker: SubmissionSource ODK adapter]
    DB[(NCCI Postgres<br/>assess schema)]
  end
  P --> S --> O
  T --> C --> O
  O --> ODB
  W -- OData / REST, service account --> O
  W --> DB
```

- **One ODK project per programme environment.** One form per instrument version (`ncci_baseline` with the ODK form version = instrument semver).
- **Facility routing:** each facility-wave gets an opaque, random **facility token** (`assess.facility_wave.public_link_token`, 128-bit, not derived from the facility name). The proxy maps `/s/{token}` to a **public access link** for the form and passes the facility code as a hidden preloaded field. The token identifies the facility and the wave, never a person; it expires when the window closes.
- **Enumerators:** ODK *app users*, one per enumerator per assigned facility, with the facility preset in the form. Their identity is dropped at ingest (§4).
- **ODK admin UI:** only on the private network (VPN, SSH tunnel or IP allow-list) with MFA (ADR-006).

## 2. Form rules (enforced by a form linter in CI)

| Rule | Why |
|---|---|
| No `deviceid`, `subscriberid`, `simserial`, `phonenumber`, `username`, `email`, `audit`, `geopoint`, `geotrace`, `geoshape`, `start-geopoint`, `image`, `audio`, `video`, `background-audio` | Metadata and media identify people or devices |
| No free-text (`text`) questions; no "other, specify" | Free text can identify (S0 §8) |
| `start` and `end` are allowed only to compute a **duration bucket** on the device; raw timestamps are dropped at ingest | Timing correlation |
| No `calculate` that classifies wellbeing or distress | SOT-09: support shown to all; no stored flags |
| Every scored item has a code `P{1-4}_{SCALE}_{nn}` plus metadata (pillar, scale, min, max, reverse, sensitive) | Scoring reads metadata, not code |
| Sensitive items offer `prefer_not` | Voluntary answering |
| The consent question gates the rest; "No" ends with no submission | Consent |
| Profile items are banded single-select | Data minimisation |
| Form title includes `DRAFT — not validated` until instrument v1.0.0 is approved | Prevents a draft being mistaken for the real thing |

## 3. Synchronisation

| Job | Schedule | Steps |
|---|---|---|
| `odk.sync` | Hourly during open windows; on demand | 1. Fetch new submissions via OData (`$filter=__system/submissionDate gt {cursor}`, paged). 2. If form encryption is on, decrypt in the worker with the private key held only by the worker (D-27). 3. Map to the allow-list (§4). 4. Upsert `assess.submission` keyed on the ODK `instanceID` (UUID made on the device): idempotent. 5. Insert long-form `assess.answer`. 6. Record `assess.sync_run` (counts only). 7. Advance the cursor. |
| `odk.review_state` | After quality review | Sets the ODK review state (`approved` / `rejected`) so ODK and NCCI agree on exclusions. |
| `assess.response_counts` | Hourly | Counts by department into `analytics.response_count`. |
| `odk.purge` | On the retention schedule (D-14) | Deletes submissions in ODK Central (API + purge) once they are past the retention period **and** present in NCCI's store. |

Failures alert the M&E analyst; the cursor only advances after a successful commit. Retries are safe because the upsert is idempotent.

## 4. Ingest allow-list (metadata review)

| ODK field | Kept? | Stored as | Risk if kept as-is |
|---|---|---|---|
| `meta/instanceID` | Yes | `submission.id` (random UUID) | None; random per submission |
| `__system/submitterId`, `submitterName` | **No** | — | Links a submission to an enumerator app user, so the enumerator plus the time narrows to a person |
| `__system/deviceId`, `userAgent` | **No** | — | Device identification |
| `__system/submissionDate`, `updatedAt` | Date only | `submission.submitted_on` (date) | Timing correlation with shifts |
| `start`, `end` | **No** (only the device-computed bucket) | `submission.duration_bucket` (`<10`, `10–15`, `15–20`, `20–30`, `>30` min) | Exact timing |
| `__system/attachmentsPresent`, `status`, `edits` | No | — | — |
| Facility hidden field | Yes (validated against the token) | `submission.facility_wave_id` | — |
| Mode (self / enumerator) | Yes | `submission.mode` | Low; enumerator mode at small facilities is only shown in aggregate |
| Item answers on the allow-list from item metadata | Yes | `assess.answer` | Governed by the aggregation policy |
| Any other field | **No; the submission is quarantined and an alert raised** | — | Unknown fields could be identifying |

An automated test injects every disallowed field and asserts that none is stored.

## 5. Network and logging

- The proxy is configured **without client-IP logging** on `/s/*` and `/odk-collect/*`. ODK Central's own nginx is behind the proxy (`SSL_TYPE=upstream`) with access logging off or IP-anonymised.
- Respondent traffic is TLS-only. HSTS is on.
- No third-party scripts or fonts are loaded in ODK Web Forms.
- Rate limiting on `/s/*` uses an in-memory token bucket keyed on a salted, rotating hash that is never persisted.

## 6. Security model

| Concern | Control |
|---|---|
| ODK admin accounts | Few named accounts; strong passwords + MFA via VPN-only access; no shared accounts |
| Worker service account | Read access to the NCCI project only; credentials in a secret file; rotated |
| App users (enumerators) | One per enumerator; revoked at the end of fieldwork; ODK Collect configured to *delete after send* and *disable editing of sent forms*; device PIN required |
| Public links | One per facility-wave; revoked when the window closes; never per person |
| Encryption | Form encryption on in production (D-27): submissions are encrypted on the device; the private key exists only in the worker's secret store and offline backup |
| Backups | ODK database and attachments included in encrypted backups; same retention as raw data |

## 7. Assessment data lifecycle

```mermaid
stateDiagram-v2
  [*] --> OnDevice: respondent consents and answers
  OnDevice --> InODK: submit (queued offline if needed)
  InODK --> Ingested: hourly sync (allow-list, date-only, no submitter)
  Ingested --> Reviewed: analyst quality review (duplicates, speeders, >100% response)
  Reviewed --> Scored: scoring job with method + aggregation policy versions
  Scored --> Reported: report generated, reviewed, released
  Ingested --> PurgedFromODK: after confirmation + retention rule
  Scored --> RawDeleted: retention period ends (D-14)
  RawDeleted --> [*]: aggregates and codebook kept
```

| Stage | Where | Who can read | Retention (proposal, D-14) |
|---|---|---|---|
| On device | Phone or tablet | Respondent / enumerator until sent | Cleared on send |
| ODK Central | ODK DB | Worker service account; ODK admins (break-glass) | Until ingested + confirmed; at most the raw retention period |
| `assess` | NCCI DB | Worker roles only | Programme period + 12 months |
| De-identified export | Object storage | Analyst | 7 days |
| `analytics` / reports | NCCI DB / object storage | Scoped roles | Programme period + 5 years |

## 8. Real-data switch

Real (non-synthetic) collection requires `core.governance_gate` rows for gates G1–G10 (DATA_GOVERNANCE §9) all marked passed by an admin, **and** the environment `production`. Otherwise opening a non-synthetic facility-wave is rejected in the service layer and by a database trigger.
