# Architecture

Gamified Life is a self-hosted web app (one Docker container, SQLite, for one player) that turns habits, tasks, quests and skills into EXP, Gold, levels and ranks, with a Three.js scene. The product source is the [cahier des charges](docs/cahier-des-charges.md).

Repository: public GitHub `romlugas/gamified-life` (made public by the board on 2026-12-09 so that Actions minutes are free; no secret may ever be committed). UI language: French. One player, one avatar.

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

## Toolchain notes

- **TypeScript is pinned to 6.0.3, not 7.x** (ROM-187, accepted by the CTO). typescript-eslint 8.75 only supports TypeScript below 6.1. Upgrade TypeScript in a dedicated ticket once typescript-eslint supports the next major.
- Pinned exact versions (no `^`) for next, react, react-dom, typescript and vitest. Upgrades go through a ticket (ADR 0001, D1).
- `scripts/check.sh` must stay executable in git (mode 100755). The repository lives on a Windows drive, so set the bit with `git update-index --chmod=+x` for any new script.

## Persistence notes (ROM-189)

These notes refine ADR 0001 D4. They are implementation choices, not a stack change.

- **Prisma 7 with the `better-sqlite3` driver adapter** (`@prisma/adapter-better-sqlite3`). Prisma 7 has no Rust query engine, so the SQLite driver is the native module `better-sqlite3`. It is the only native module in the app and must build or install on both `linux/amd64` and `linux/arm64` (glibc, hence `node:24-bookworm-slim`).
- The Prisma client is generated into `apps/web/src/generated/prisma` (git-ignored). `dev`, `build`, `typecheck` and `test` run `prisma generate` first.
- `DATABASE_URL` is resolved by `apps/web/src/server/database-url.ts`, which both the app and `prisma.config.ts` use. The default is `file:/data/gamified-life.db` in production and `file:./data/dev.db` (relative to `apps/web`) elsewhere. Relative paths resolve against the working directory. Prisma 7 does not read `.env` by itself, so `prisma.config.ts` loads an optional local `.env`.
- `getDb()` is a lazy singleton: `next build` never opens the database. The pragmas (WAL, `busy_timeout=5000`, `foreign_keys=ON`, `synchronous=NORMAL`) are applied when the connection opens.
- **Runner image**: `prisma` is a runtime dependency because the container runs `prisma migrate deploy` at startup. The runner therefore carries the Prisma CLI, its schema engine (needs `openssl`) and the migration files. The seed is bundled with esbuild into `apps/web/prisma/dist/seed.mjs`, so the runner does not need `tsx`.
- **Seed idempotence**: the avatar (fixed id `avatar`), ranks and default settings are upserts that never update existing rows. Stat attributes, sample Marketplace items and Custom Rewards are written once, behind the `seed.initialContent` setting, so a sample the player deleted does not come back.
- Migrations are append-only: never edit a committed migration, add a new one.
- **Known advisory**: `npm audit` reports high-severity advisories in `effect`, a transitive dependency of the Prisma CLI. It only runs at migration time and is never reachable from an HTTP request. Re-check when Prisma releases an update.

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
