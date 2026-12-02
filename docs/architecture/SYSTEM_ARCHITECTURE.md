# System Architecture — NCCI Digital Ecosystem

| | |
|---|---|
| Status | **Proposed — Draft v0.1, pending approval of D-02, D-03, D-04, D-05, D-07, D-23** |
| Date | 2 December 2026 |
| Related | [Database schema](DATABASE_SCHEMA.md) · [Threat model](../security/THREAT_MODEL.md) · [Deployment plan](../deployment/DEPLOYMENT_PLAN.md) · [Decisions](../decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md) |

## 1. Architectural principles

1. **Anonymity by construction.** Identifying data is never collected, so it cannot leak. Raw answers sit in a separate database schema that dashboards cannot read (database permissions, not only code).
2. **Suppress at the source.** Disclosure control happens in the scoring job that writes the tables dashboards read. The UI enforces it a second time.
3. **Build once, configure per facility** (S2 §1). Facilities, levels, pillars, waves, instruments and fees are data.
4. **Buy or adopt the hard parts; build what is NCCI-specific.** ODK handles offline collection; Keycloak handles identity; NCCI code handles engagement, scoring, suppression, dashboards and reports.
5. **One foundation, progressive modules.** Every module shares the facility identifier, the identity provider and the audit log (S1 §8: "a shared facility identifier and approved reporting standards connect the systems").
6. **Separate oversight from commerce** (S1 §12). Engagement and fee data are invisible to oversight and facility roles.
7. **Low bandwidth first.** Static public site, small dashboard payloads, offline survey.

## 2. Context

```mermaid
flowchart LR
  subgraph People
    V[Public visitor]
    R[Staff respondent<br/>no login]
    E[Enumerator<br/>tablet]
    F[Facility focal person /<br/>leadership / client group]
    N[NCCI team:<br/>engagement, M&E, admin]
  end

  subgraph NCCI["NCCI Digital Ecosystem"]
    WEB[Public website<br/>nccipartners.com]
    ODK[ODK Central<br/>forms.]
    PLT[Platform app<br/>assess. / admin.]
    IDP[Keycloak<br/>id.]
  end

  LMS[(Moodle LMS<br/>learn. — R4)]
  CMS[(Headless CMS — R3)]

  V --> WEB
  WEB -- contact / interest forms --> PLT
  R -- per-facility link / QR --> ODK
  E -- ODK Collect, offline --> ODK
  F --> PLT
  N --> PLT
  PLT -. OIDC .-> IDP
  LMS -. OIDC, R4 .-> IDP
  CMS -. R3 .-> WEB
```

## 3. Containers

```mermaid
flowchart TB
  subgraph Edge["Caddy reverse proxy (TLS, security headers, IP logging disabled on forms.)"]
  end

  subgraph Public["Static hosting"]
    WEB["apps/web — Astro 7 static site"]
  end

  subgraph Platform["apps/platform — Next.js (App Router, TypeScript)"]
    UI["Server-rendered pages<br/>engagement · dashboards · reports · admin"]
    API["Route handlers<br/>public forms API · report download · exports"]
    AUTHZ["Authorisation layer<br/>role + facility scope + audit"]
  end

  subgraph Worker["apps/worker — Node TypeScript (pg-boss queue)"]
    SYNC["ODK sync (hourly)<br/>strip metadata → assess.*"]
    SCORE["Scoring (nightly + on demand)<br/>→ analytics.* with suppression"]
    REPORT["Report renderer<br/>Playwright → PDF"]
  end

  ODK["ODK Central (Docker)<br/>Web Forms/Enketo + Collect API"]
  KC["Keycloak<br/>OIDC, TOTP MFA"]

  subgraph DB["PostgreSQL 16"]
    CORE[("core · engagement · audit")]
    ASSESS[("assess — raw answers<br/>RESTRICTED")]
    ANALYTICS[("analytics — scores<br/>suppressed")]
  end

  OBJ[("Object storage<br/>signed agreements, report PDFs<br/>encrypted")]

  UI --> AUTHZ --> CORE
  AUTHZ --> ANALYTICS
  API --> AUTHZ
  SYNC --> ODK
  SYNC --> ASSESS
  SCORE --> ASSESS
  SCORE --> ANALYTICS
  REPORT --> ANALYTICS
  REPORT --> OBJ
  UI -. OIDC .-> KC
```

### 3.1 Container responsibilities

| Container | Responsibility | Reads | Writes | Must never |
|---|---|---|---|---|
| `apps/web` (Astro, static) | Public site and Knowledge Hub front end | Content collections (Git), pillar config package | — | Hold any personal data; load third-party trackers |
| `apps/platform` (Next.js) | Engagement, facility admin, dashboards, report access, public-form intake | `core`, `engagement`, `analytics`, `audit` (insert) | `core`, `engagement`, `audit`, `intake` | Read `assess.answer` or `assess.submission` (DB role has no grant) |
| `apps/worker` (Node) | ODK sync, scoring, suppression, report rendering, exports | ODK API, `assess`, `analytics`, `core` | `assess`, `analytics`, object storage, `audit` | Write identifying fields; log answer values |
| ODK Central | Form hosting, offline collection, encryption, submission store | — | Its own database | Be exposed to anything but the survey routes; keep IP logs |
| Keycloak | Users, credentials, MFA, roles, OIDC sessions | — | Its own database | Store facility scope as the only check (scope is re-checked in the platform DB) |
| PostgreSQL | System of record | — | — | Accept connections from outside the private network |

### 3.2 Database roles (enforced least privilege)

| DB role | `core` | `engagement` | `assess` | `analytics` | `audit` |
|---|---|---|---|---|---|
| `platform_app` | RW | RW | **none** | R (only via scoped views) | INSERT only |
| `worker_ingest` | R | — | RW | — | INSERT only |
| `worker_score` | R | — | R | RW | INSERT only |
| `worker_export` | R | — | R (de-identified export view) | R | INSERT only |
| `migrator` | DDL | DDL | DDL | DDL | DDL |

Facility scoping for dashboards uses PostgreSQL row-level security on `analytics` views, keyed on a session setting (`app.user_id`) that the platform sets per request. The application's own checks remain the first line; RLS is defence in depth.

## 4. Key flows

### 4.1 Survey collection → dashboard

```mermaid
sequenceDiagram
  participant R as Respondent
  participant O as ODK Central
  participant W as Worker (sync)
  participant A as assess schema
  participant S as Worker (score)
  participant N as analytics schema
  participant D as Dashboard
  R->>O: Opens per-facility link (facility_id, wave in URL)
  R->>O: Consent = No → form ends, nothing submitted
  R->>O: Consent = Yes → answers, submits (offline queue if needed)
  W->>O: Hourly: pull new submissions (OData)
  W->>W: Drop submitter, device, IP, geo, timing metadata except started/submitted date
  W->>A: Upsert submission + answers (long form), idempotent on instance UUID
  S->>A: Nightly: read answers for open/closed waves
  S->>N: Write indices with n, CI; suppressed cells have value NULL + flag
  D->>N: Read scoped views only
```

### 4.2 Engagement → baseline gate

`Agreement signed` and `Data & safeguarding arrangements agreed` must both be complete before an admin can open a baseline wave for the facility (ENG-07). The check is a database constraint plus a service-layer rule.

### 4.3 Report generation

Wave closes → analyst triggers scoring → reviews dashboard → requests report → worker renders `/reports/print/[facility]/[wave]` (an internal print route using the same components) via Playwright → PDF with watermark → stored in object storage → status Draft → M&E lead marks Reviewed → Released, visible to facility roles. Every download is audited.

## 5. Technology choices

| Concern | Choice | Decision | Notes |
|---|---|---|---|
| Monorepo | npm workspaces | D-23 | `package-lock.json` already used. Turborepo only if build times require it. |
| Public site | Astro 7, static, Tailwind 4 | existing | Keep the current design tokens in `src/styles/global.css`. |
| Platform web app | Next.js (App Router), TypeScript, React Server Components, Tailwind 4 | D-02 | Server-rendered dashboards keep client JavaScript small. |
| ORM / migrations | Drizzle ORM + drizzle-kit SQL migrations | D-02 | Typed schema shared by platform and worker. RLS policies written in raw SQL migrations. |
| Database | PostgreSQL 16 | S2 | Separate schemas and roles as in §3.2. |
| Jobs | pg-boss (Postgres-backed queue) | D-04 | No Redis needed. |
| Collection | ODK Central (Docker), ODK Web Forms/Enketo, ODK Collect | D-03 | XLSForm in `instruments/`. |
| Identity | Keycloak (OIDC, TOTP) | D-05 | Realm per environment. Later the IdP for Moodle and CMS. |
| Charts | Recharts (server-friendly wrapper) or ECharts | — | Each chart paired with a data table. |
| PDF | Playwright (Chromium) printing an internal route | S2 | Same components as the dashboard. |
| Validation | Zod | — | Shared schemas for forms and API. |
| Testing | Vitest (unit), Playwright (end-to-end), axe-core (accessibility) | — | Scoring tests against hand-calculated fixtures. |
| Containers | Docker Compose; Caddy reverse proxy | S2 | One compose file per environment. |
| Object storage | S3-compatible (MinIO locally) with server-side encryption | — | Signed agreements and report PDFs. |

## 6. Repository structure (proposed, D-23)

```text
/
├── apps/
│   ├── web/                 # existing Astro site moved here (no content change)
│   ├── platform/            # Next.js: engagement, dashboards, reports, admin
│   └── worker/              # ODK sync, scoring, report rendering, exports
├── packages/
│   ├── config/              # pillars (P1–P4), facility levels, stages, fee schedule — shared by web + platform
│   ├── db/                  # Drizzle schema, SQL migrations, RLS policies, DB roles
│   ├── scoring/             # pure functions: rescale, scale means, indices, CI, suppression
│   ├── authz/               # role/permission matrix, scope checks
│   └── synthetic-data/      # deterministic seed generator (is_synthetic = true)
├── instruments/
│   └── baseline/0.1.0-draft/ # XLSForm + item metadata (draft until D-09)
├── infra/
│   ├── compose/             # local, staging compose files
│   ├── caddy/
│   └── keycloak/            # realm export (no secrets)
└── docs/                    # this documentation
```

## 7. Progressive integration of later modules

Each later module joins through the same three seams: **facility identifier**, **identity provider** and **audit log**. None needs changes to R1 tables beyond additive migrations.

| Module (release) | Integration seam | What R1 already provides | Additive work |
|---|---|---|---|
| Action register (R2) | `core.facility`, `analytics.score`, `audit` | Facility IDs, waves, weakest items | `improve.action`, `improve.action_evidence`; register UI; scorecard view |
| Midline / endline (R2) | `assess.wave.type` | Wave types already include midline and endline | Comparison views |
| Oversight view (R2) | Roles, RLS views | Role defined, disabled | Approved-indicator publication flag; view |
| Leadership interview, readiness evidence (R2) | `assess.instrument` with `instrument_kind` | Instrument versioning | New instrument kinds; evidence file storage |
| Knowledge Hub CMS (R3) | Astro content source; Keycloak for editors | Static site with content collections | Headless CMS (e.g. Directus/Payload/WordPress headless — decide in R3) with a review workflow; Astro builds from its API |
| Support Directory (R3) | `intake` schema, audit | Form intake pattern | `directory.*` listings, vetting, concerns |
| Learning Academy (R4) | Keycloak OIDC; facility ID as a Moodle custom profile field or cohort ID | IdP, facility registry | Moodle deployment; nightly completion import into `learn.completion_aggregate` (aggregate per facility and pillar) |
| Hospital KPIs (R5) | `core.facility`, `analytics` | Facility registry | `kpi.*` tables with existing definitions; import |
| Workflow automation (R5) | Event outbox table `core.outbox` (created in R1, unused) | Outbox pattern | n8n or webhooks consume events |

## 8. Environments (summary)

`local` (Docker Compose, synthetic) → `ci` (ephemeral) → `staging` (synthetic only, access-restricted) → `production` (**not created in Phase 0 or R1 build**, gated). See [DEPLOYMENT_PLAN.md](../deployment/DEPLOYMENT_PLAN.md).

## 9. Architecture decisions to record as ADRs

When approved, record each as a short ADR in `docs/decisions/adr/`:
ADR-001 Monorepo and stack (D-02, D-23) · ADR-002 ODK Central for collection (D-03) · ADR-003 TypeScript scoring (D-04) · ADR-004 Keycloak (D-05) · ADR-005 Schema separation and DB roles · ADR-006 Suppression algorithm (D-11) · ADR-007 Hosting and residency (D-06).
