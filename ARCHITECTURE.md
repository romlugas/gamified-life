# Architecture

Gamified Life is a self-hosted web app (one Docker container, SQLite, for one player) that turns habits, tasks, quests and skills into EXP, Gold, levels and ranks, with a Three.js scene. The product source is the [cahier des charges](docs/cahier-des-charges.md).

Repository: private GitHub `romlugas/gamified-life`. UI language: French. One player, one avatar.

This file is the index of technical decisions. The CTO keeps it up to date. Any change to the core stack (Next.js, SQLite/Prisma, react-three-fiber, single image) needs a new ADR and the board's approval.

## Decision records

| ADR | Title | Status |
|---|---|---|
| [0001](docs/adr/0001-stack.md) | Stack, repository layout and runtime architecture | Accepted (2026-12-09) |

## Specifications

- [Engine specification](docs/spec/engine.md): level curves, ranks, multipliers, rewards, streaks, events, data model, test vectors.

## At a glance

```
Browser ── Server Components (reads) ──┐
       └─ Server Actions (mutations) ──┤
                                       ▼
                      apps/web/src/server/services  ──►  packages/engine (pure rules)
                                       │
                                       ▼
                         Prisma ──► SQLite /data/gamified-life.db
instrumentation.ts ──► daily rollover job (TZ, DAY_START_HOUR)
GET /api/health ──► Docker HEALTHCHECK
```

## File ownership

Two engineers should not edit the same area in parallel. If a ticket needs to cross a boundary, the ticket says so explicitly.

| Path | Owner |
|---|---|
| `packages/engine/**` | Backend Engineer |
| `apps/web/prisma/**`, `apps/web/src/server/**`, `apps/web/src/instrumentation.ts`, `apps/web/src/app/api/**` | Backend Engineer |
| `apps/web/src/app/**` (except `api/`), `apps/web/src/components/**`, `apps/web/src/styles/**`, `apps/web/src/i18n/**` | Frontend Engineer |
| `apps/web/public/models/**`, `docs/design/**` | Designer |
| Root `package.json`, tooling configs, `scripts/**`, `Dockerfile`, `docker-compose*.yml`, `.dockerignore`, `.github/**` (CI) | DevOps Engineer |
| `apps/web/e2e/**`, `docs/qa/**` | QA Engineer |
| `ARCHITECTURE.md`, `CONTRIBUTING.md`, `docs/adr/**`, `docs/spec/**` | CTO |
| `README.md` | DevOps (run and deploy sections), CTO (review) |

## Milestones

- **M0 Scoping**: ADR 0001, engine specification, ticket breakdown (ROM-186).
- **M1 Foundation**: monorepo scaffold, engine, Prisma schema, auth, Docker image.
- **M2 MVP gameplay**: domain services and all MVP screens, notifications, stat points, e2e smoke tests.
- **M3 3D**: dashboard scene, effects, themes, 2D fallback, 3D Marketplace.
- M4 life modules and M5 quality/deployment come later.
