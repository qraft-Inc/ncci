# System Architecture — NCCI Digital Ecosystem

| | |
|---|---|
| Status | **Accepted — v0.2 (2 December 2026).** D-02, D-03, D-04, D-05, D-07, D-23 approved; see [ADRs](../decisions/adr/). |
| Date | 2 December 2026 |
| Related | [Database schema](DATABASE_SCHEMA.md) · [Threat model](../security/THREAT_MODEL.md) · [Deployment plan](../deployment/DEPLOYMENT_PLAN.md) · [Decisions](../decisions/ASSUMPTIONS_AND_OPEN_QUESTIONS.md) |

## 1. Architectural principles

1. **Anonymity by construction.** Identifying data is never collected, so it cannot leak. Raw answers sit in a separate database schema that dashboards cannot read (database permissions, not only code).
2. **Suppress at the source.** Disclosure control happens in the scoring job that writes the tables dashboards read. The UI enforces it a second time.
3. **Build once, configure per facility** (S2 §1). Facilities, levels, pillars, waves, instruments and fees are data.
4. **Buy or adopt the hard parts; build what is NCCI-specific.** ODK handles offline collection; Keycloak handles identity; NCCI code handles engagement, scoring, suppression, dashboards and reports.
5. **One ecosystem, three systems, one administration layer.** System A (Monitoring & Assessment), System B (Learning Academy) and System C (Knowledge & Documentation Hub) share the institution identifier, the identity provider (Keycloak), the configuration package and the audit log (S0 §5; S1 §8).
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
    WEB[System C front end<br/>Astro · nccipartners.com]
    ODK[ODK Central<br/>private; survey paths via assess.]
    PLT[System A + admin layer<br/>Next.js · assess. / admin.]
    IDP[Keycloak<br/>auth.]
  end

  LMS[(System B: Moodle<br/>learn. — R3)]
  CMS[(System C: headless CMS — R2)]

  V --> WEB
  WEB -- contact / interest forms --> PLT
  R -- per-facility link / QR --> ODK
  E -- ODK Collect, offline --> ODK
  F --> PLT
  N --> PLT
  PLT -. OIDC .-> IDP
  LMS -. OIDC, R3 .-> IDP
  CMS -. R2 .-> WEB
  CMS -. OIDC, R2 .-> IDP
```

## 3. Containers

```mermaid
flowchart TB
  subgraph Edge["Caddy reverse proxy (TLS, security headers, no client-IP logging on survey paths)"]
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
| ODK Central | Form hosting, offline collection, encryption, submission store (see [ODK_INTEGRATION.md](ODK_INTEGRATION.md)) | — | Its own database | Be exposed to anything but the survey routes; keep IP logs |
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
| Containers | Docker Compose; Caddy reverse proxy | S2 | One compose file per environment. Tests use PGlite (in-process PostgreSQL) so they run without Docker. |
| Object storage | S3-compatible (MinIO locally) with server-side encryption | — | Signed agreements and report PDFs. |

## 6. Repository structure (proposed, D-23)

```text
/
├── apps/
│   ├── web/                 # Astro public site (System C front end) — migrated from the repo root
│   ├── platform/            # Next.js: System A + programme administration (Sprint 1)
│   └── worker/              # ODK sync, scoring, report rendering, exports (Sprint 2+)
├── packages/
│   ├── config/              # source-of-truth config: pillars, systems, cycle, packages, stages,
│   │                        #   programme policy, branding, domains, aggregation policy, candidates
│   ├── design-tokens/       # NCCI design system tokens (CSS theme for Tailwind 4)
│   ├── db/                  # Drizzle schema, SQL migrations, roles, RLS, PGlite test harness
│   ├── authz/               # role catalogue, permission matrix, scope checks
│   ├── scoring/             # scoring method + aggregation policy engine (Sprint 3)
│   └── synthetic-data/      # deterministic fictional demo data
├── instruments/             # XLSForm + item metadata (Sprint 1–2)
├── infra/
│   ├── compose/             # local services (Postgres, Keycloak, Mailpit); ODK later
│   └── keycloak/            # realm as code (no secrets)
└── docs/
```

## 7. Progressive integration of later releases

Each later module joins through the same three seams: **facility identifier**, **identity provider** and **audit log**. None needs changes to R1 tables beyond additive migrations.

| Module (release) | Integration seam | What R1 already provides | Additive work |
|---|---|---|---|
| Lightweight recommendation + action registers | — | **Built in R1** (`improve.recommendation`, `improve.action`) | R4 extends them to full action plans, budgets and evidence |
| Midline / endline (R2) | `assess.wave.type` | Wave types already include midline and endline | Comparison views |
| Oversight view (R2) | Roles, RLS views | Role defined, disabled | Approved-indicator publication flag; view |
| Leadership interview, readiness evidence (R2) | `assess.instrument` with `instrument_kind` | Instrument versioning | New instrument kinds; evidence file storage |
| Knowledge Hub CMS (R3) | Astro content source; Keycloak for editors | Static site with content collections | Headless CMS (e.g. Directus/Payload/WordPress headless — decide in R3) with a review workflow; Astro builds from its API |
| Support Directory (R3) | `intake` schema, audit | Form intake pattern | `directory.*` listings, vetting, concerns |
| Learning Academy (R4) | Keycloak OIDC; facility ID as a Moodle custom profile field or cohort ID | IdP, facility registry | Moodle deployment; nightly completion import into `learn.completion_aggregate` (aggregate per facility and pillar) |
| Hospital KPIs (R5) | `core.facility`, `analytics` | Facility registry | `kpi.*` tables with existing definitions; import |
| Workflow automation (R5) | Event outbox table `core.outbox` (created in R1, unused) | Outbox pattern | n8n or webhooks consume events |

### 7.1 Knowledge Hub CMS — provisional recommendation (D-21, decided in R2)

| Criterion | Payload CMS 3 | Directus | WordPress (headless) |
|---|---|---|---|
| Stack fit (TypeScript, Next.js, PostgreSQL) | Native: config in TypeScript, runs as a Next.js app, PostgreSQL adapter | Node service; PostgreSQL; config mostly via UI | PHP + MySQL; a separate stack |
| Editorial workflow (drafts, versions, scheduled publish, approval) | Drafts and versions built in; approval via access control + status field | Flows and permissions; revisions | Mature; plugins needed for approval |
| Keycloak SSO | Via an OIDC plugin/custom strategy | Built-in OpenID SSO | Plugins |
| Astro integration | REST/GraphQL at build time | REST/GraphQL at build time | REST at build time |
| Operating burden for one team | Low (same stack) | Medium (another service) | Higher (another language, frequent patching) |

**Recommendation:** Payload CMS as `apps/cms` with its **own database** (not the programme DB), publishing to Astro via build hooks. Simplest sustainable option on the existing stack. Directus is the fallback if editors need a no-code schema UI. Final choice at the start of R2.

### 7.2 Learning Academy (R3)

Moodle (supported LTS) at `learn.`, with Keycloak OIDC (Moodle OAuth 2 / OpenID Connect issuer). Four course categories, one per pillar (codes P1–P4). An institution maps to a Moodle cohort keyed by the institution code. A nightly job imports **aggregate** completion per institution and pillar into `learn.completion_aggregate`. No fabricated course content: only approved course shells.

## 8. Environments (summary)

`local` (synthetic; PGlite or Docker Compose) → `ci` (ephemeral, PGlite) → `demo` (presenter laptop, synthetic, offline — Mbarara) → `staging` (synthetic only, access-restricted, needs approval) → `production` (**not created**; gated). See [DEPLOYMENT_PLAN.md](../deployment/DEPLOYMENT_PLAN.md).

## 9. Architecture decisions to record as ADRs

When approved, record each as a short ADR in `docs/decisions/adr/`:
ADR-001 Monorepo and stack (D-02, D-23) · ADR-002 ODK Central for collection (D-03) · ADR-003 TypeScript scoring (D-04) · ADR-004 Keycloak (D-05) · ADR-005 Schema separation and DB roles · ADR-006 Suppression algorithm (D-11) · ADR-007 Hosting and residency (D-06).
