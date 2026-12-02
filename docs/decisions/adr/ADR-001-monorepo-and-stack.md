# ADR-001 — Monorepo and technology stack

- **Status:** Accepted, 2 December 2026 (D-02, D-23)
- **Approver:** Programme lead

## Context

The repository held a static Astro 7 site. NCCI also needs a programme application (engagement, assessment, dashboards, reports, registers), background jobs, shared configuration and, later, a CMS and an LMS. The programme lead approved keeping Astro for the public website, Next.js + TypeScript for the programme application, PostgreSQL, and established open-source systems over rebuilding.

## Decision

- One **npm-workspaces monorepo**:
  - `apps/web` — the existing Astro site, moved with its behaviour, URLs and design preserved.
  - `apps/platform` — Next.js (App Router, TypeScript).
  - `apps/worker` — Node TypeScript jobs (later sprint).
  - `packages/config` — authoritative programme configuration (pillars, systems, packages, stages, branding, domains, candidate register).
  - `packages/db` — Drizzle ORM schema and SQL migrations.
  - `packages/authz` — roles, permissions, scope checks.
  - `packages/synthetic-data` — the deterministic demo data generator.
  - `packages/design-tokens` — the shared NCCI design tokens (CSS).
- **PostgreSQL 16** is the system of record. Tests run against PGlite (in-process PostgreSQL), so CI and laptops do not need Docker.
- TypeScript strict mode everywhere; Vitest for unit and database tests.
- A recoverable baseline was tagged (`baseline/pre-sprint0`) before restructuring.

## Consequences

- One install, one lockfile, shared types between the web, platform and jobs.
- Two web frameworks to maintain (Astro, Next.js). Justified: a static, low-bandwidth public site vs an authenticated application.
- The Astro commands now run from `apps/web` (or `npm run dev:web` at the root).
