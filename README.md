# NCCI Digital Ecosystem

The National Care for Caretakers Initiative (NCCI) is a proposed five-year programme to strengthen the wellbeing, safety, welfare and professional growth of Uganda's health workforce. This repository holds the public website (`nccipartners.com`), the programme platform and shared packages.

> **Status:** Sprint 0 (foundation) is complete. All data is synthetic, and nothing is deployed. Real workforce data collection is disabled until the governance gates are satisfied.

## Quick start

Requires Node ≥ 22.23.4 (see `.nvmrc`).

```sh
npm install
npm run typecheck
npm run build:web      # or: npm run build:web:npx-node, on older Node
npm test
npm run dev:web        # http://localhost:4321
```

Local synthetic database (no Docker needed):

```sh
npm run db:seed:pglite -- --env local --reset
```

## Layout

| Path | What |
|---|---|
| `apps/web` | Astro public website |
| `packages/config` | Programme configuration: four pillars, engagement journey, delivery packages, policies |
| `packages/design-tokens` | NCCI design tokens |
| `packages/db` | PostgreSQL migrations, roles, RLS, integrity triggers, tests |
| `packages/authz` | Roles, permissions and institutional scope |
| `packages/synthetic-data` | Fictional demonstration data |
| `infra` | Keycloak realm as code; Docker Compose for local services |
| `docs` | PRD, architecture, security, deployment, decisions and ADRs |

## Where to start

- [`docs/decisions/SOURCE_OF_TRUTH.md`](docs/decisions/SOURCE_OF_TRUTH.md): authoritative decisions
- [`docs/product/PRD.md`](docs/product/PRD.md): what is being built
- [`docs/product/FEATURE_STATUS.md`](docs/product/FEATURE_STATUS.md): what exists today
- [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md): rules for contributors and AI agents

The previous Astro-starter state is preserved at the git tag `baseline/pre-sprint0`.
