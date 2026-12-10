# ADR 0001 - Stack, repository layout and runtime architecture

- Status: Accepted (board sign-off on ROM-186, 2026-12-09).
- Date: 2026-12-09
- Deciders: board (architecture A, V1 scope), CTO (everything below)
- Related: [cahier des charges](../cahier-des-charges.md), [engine specification](../spec/engine.md)

## Context

Gamified Life is a self-hosted clone of the Notion template *Gamified Life OS*: habits, tasks, quests and skills earn EXP and Gold, Life Areas and the player level up, Gold buys rewards, and a Three.js scene shows the player's progress. It runs on the board's NAS with Docker, for **one player**, with no external services.

The board already chose **architecture A**: a Next.js monolith (App Router, TypeScript), SQLite through Prisma, react-three-fiber/drei for 3D, one Docker container, data in `./data`. V1 scope is M0 to M3 (gameplay MVP + 3D).

This ADR fixes the details the engineers need before M1 starts.

## Decisions

### D1. Monorepo with npm workspaces

```
/
├─ apps/web/                 Next.js app (UI, server actions, route handlers)
│  ├─ prisma/                schema.prisma, migrations/, seed.ts
│  ├─ public/                static files, 3D assets (public/models), decoders (public/decoders)
│  └─ src/
│     ├─ app/                routes (App Router)             -> Frontend
│     ├─ components/         React components                 -> Frontend
│     ├─ components/three/   3D scene (client only)           -> Frontend
│     ├─ styles/             themes and design tokens         -> Frontend (from Designer's tokens)
│     ├─ server/             db client, services, actions,    -> Backend
│     │                      auth, daily job
│     └─ instrumentation.ts  starts the daily job             -> Backend
├─ packages/engine/          pure TypeScript game rules        -> Backend
├─ docs/                     adr/, spec/, design/, qa/
├─ scripts/check.sh          the single local/CI check entry   -> DevOps
├─ Dockerfile, docker-compose.yml, .dockerignore               -> DevOps
└─ package.json              workspaces + root scripts         -> DevOps
```

- **npm workspaces**, not pnpm or Turborepo: one fewer tool in the Docker build. The workspace has only two packages.
- Runtime: **Node.js 24 LTS**. TypeScript `strict` everywhere. The M1 scaffold pins exact versions of the current stable majors of Next.js, React, Prisma, three, @react-three/fiber and drei. Upgrades go through a ticket.
- Code quality: ESLint + Prettier. Tests: **Vitest** (engine and services), **Playwright** (e2e, from M2).
- `scripts/check.sh` runs `typecheck`, `lint`, `test` and `build` from the root. Every ticket must pass it.

### D2. The engine is a pure package

`packages/engine` (`@gamified-life/engine`) contains every game rule: level curves, ranks, reward formulas, streaks, game-day computation, stat upgrade costs, purchase checks, and the events produced by an action. It has **no I/O**: no Prisma, no React, no Next.js, no `Date.now()` (the caller passes the current instant and the time zone), no `process.env`.

- Input: plain objects (current player state, the action, the configuration). Output: the reward and a list of **domain events** (`EXP_GAINED`, `LEVEL_UP`, ...). See [the engine specification](../spec/engine.md).
- Configuration (multipliers, curves, rank names) is a typed `EngineConfig` with defaults exported by the engine. The app stores overrides in the `Setting` table and passes the merged config in.
- Target: at least 90 % line and branch coverage. The engine is the part that must not regress.
- This is what lets us move to a separate API later: only `apps/web/src/server` would move.

### D3. Server layer: services, server actions, route handlers

- `apps/web/src/server/services/*` are framework-free functions (`executeHabit`, `completeTask`, `purchaseItem`, ...). Each one opens **one Prisma transaction** that reads state, calls the engine, then writes the entity change, the `Transaction` ledger row(s), the `Notification` row(s) and the cached totals. They return `{ data, events }`.
- **Reads**: Server Components call services (or read-only query helpers) directly.
- **Mutations**: Server Actions in `apps/web/src/server/actions/*` validate input with **zod**, check the session, call one service, `revalidatePath` the affected pages and return `{ ok, data, events }` or `{ ok: false, error }`. The client passes `events` to the toast system and to the 3D scene.
- **Route handlers** only where an HTTP endpoint is needed: `GET /api/health` in V1.
- The `Transaction` table is the **ledger** and the source of truth. `Avatar` and `LifeArea` keep cached totals (EXP, Gold, stat points), updated in the same database transaction. A `recomputeTotals()` service rebuilds them from the ledger if they drift. Levels and ranks are always derived from EXP by the engine and never stored as the source of truth.
- Undo creates a **reversal** transaction (negative amounts, `reversalOfId`). Rows are never deleted from the ledger.

### D4. Data: SQLite via Prisma

- One database file: `/data/gamified-life.db` (`DATABASE_URL=file:/data/gamified-life.db`). Journal mode **WAL**, `busy_timeout` 5000 ms, `foreign_keys=ON`, set when the client starts.
- One `PrismaClient` singleton (cached on `globalThis` in development).
- Schema migrations with `prisma migrate`. Migration files are committed. The container runs `prisma migrate deploy` at startup, before the server starts. This step is idempotent.
- The seed (idempotent, run at startup after the migrations) creates the singleton `Avatar`, the 10 default ranks, the default stat attributes, the default settings and a few sample Marketplace items. It never overwrites existing rows.
- **Single tenant**: there is one player. Game tables have no `userId` column. If multi-user is ever needed, it will be a separate ADR with a migration.
- All amounts (EXP, Gold, stat points) are integers. Calendar days are stored as `YYYY-MM-DD` strings ("game day", see D6). Instants are stored in UTC.
- Backups (M5): the documented procedure is to stop the container and copy `./data`, or run `sqlite3 .backup`. In-app JSON export comes later.

### D5. Authentication: one local account

- The app is reachable on the LAN (and possibly through a reverse proxy), so it is never open by default.
- **First-run setup**: while no `User` row exists, every route redirects to `/setup`, which asks for a username and a password (minimum 10 characters) and creates the only account. `/setup` returns 404 after that.
- Passwords are hashed with **scrypt** from `node:crypto`. No native dependency, which keeps the multi-arch build simple.
- Sessions are rows in a `Session` table (random 32-byte id, expiry 30 days, sliding). Cookie `gl_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` when the request is HTTPS (`x-forwarded-proto` honoured). No signing secret is needed because the id is random and checked against the database.
- Access control: the `(app)` route group layout calls `requireSession()`. Every server action calls it too. Middleware only redirects requests that have no cookie (cheap pre-check, not the security boundary). Server Actions rely on Next.js's built-in Origin check against CSRF.
- Login is rate-limited in memory: 5 failed attempts per IP per 15 minutes.
- Password recovery: start the container once with `RESET_AUTH=true`. This deletes the `User` and `Session` rows (game data is kept) so `/setup` is available again. It is documented in the README.
- **No secret is required to run the app.** Nothing secret is ever committed. `.env` files are git-ignored.

### D6. Daily job (streaks) and time zone

- **Game day**: the player's local date in the `TZ` time zone (IANA name, for example `Europe/Paris`), shifted by `DAY_START_HOUR` (default `0`; `4` means that actions before 04:00 count for the previous day). The engine computes it from `(instant, timeZone, dayStartHour)` with `Intl.DateTimeFormat`. It never relies on the process time zone.
- **Correctness does not depend on the job.** Streaks are computed from the logs: a streak is still alive if its last day is today or yesterday (see the spec, §6). Every read uses that rule, so a NAS that was off at midnight still shows correct values.
- **The job persists the result.** `instrumentation.ts` (`register()`, Node.js runtime only) starts an in-process scheduler:
  1. at startup: a catch-up rollover (one run covers any downtime, see the spec §6);
  2. then a `setTimeout` to the next day boundary in `TZ` (plus 5 s), recomputed after each run. This is DST-safe because the timer is re-armed every day, not repeated every 24 h.
- The rollover is idempotent: it resets the cached broken streaks (login and habits), creates a "streak lost" notification for each one, and records `lastRolloverDay`. No `node-cron` dependency and no OS cron.
- One container is one process, so the job cannot run twice. If we ever scale out, this needs a lock (out of scope).

### D7. 3D strategy

- The scene lives in `components/three/` and is loaded with `next/dynamic(..., { ssr: false })` from a small client wrapper. Three.js never enters the server bundle or the first-load JS of pages without a scene.
- **2D fallback**: the wrapper checks WebGL support (`webgl2`, then `webgl`), `prefers-reduced-motion` and a user setting "3D scene: on/off/auto". Without WebGL, or when the user turns 3D off, a 2D component shows the same data: avatar card, area gauges, CSS/SVG effects. The fallback is a full feature, not an error message, and the e2e tests run against it.
- **Assets**:
  - Prefer procedural low-poly geometry (crystals, islands, flames) built in code. It costs no download and is easy to theme.
  - Imported models (avatar tiers, Marketplace stalls) are glTF binary (`.glb`) compressed with **meshopt** (`gltfpack`). Textures are KTX2 when they are larger than 256 px.
  - Budget: at most 500 KB per model and 3 MB for all 3D assets.
  - Decoders (meshopt, basis/KTX2, Draco if ever needed) are **served from `public/decoders`**, never from a CDN: the NAS may have no Internet access.
  - *Amended 2026-12-10 (ROM-202)*: models load with three's `GLTFLoader`; drei is not a dependency (`useGLTF` adds nothing we need and defaults to a Draco CDN). The meshopt decoder comes from `three/examples/jsm/libs/meshopt_decoder.module.js`, so it is bundled into the lazy 3D chunk instead of `public/decoders`. That is still self-hosted and works offline. `public/decoders` holds only the basis/KTX2 transcoder.
- **Performance**: `dpr` clamped to `[1, 1.5]` (1 on mobile). Frame rate capped at 30 FPS on mobile and when the battery saver is on (custom frame limiter, `frameloop="demand"` when idle). The loop pauses when the tab is hidden. Shadows are off on mobile.
- **Reactivity**: the client keeps a small event bus. Server actions return engine events, the bus forwards them to toasts and to the scene (level-up burst, gold particles, streak flames). The scene reads player and area data as props from the server.
- **Themes**: CSS variables on `<html data-theme="...">` (Dark, Light, Fantasy, Cyberpunk in V1). The scene reads its palette from the same tokens. The selected theme is stored in the `Setting` table and rendered on the server, so the page never flashes the wrong theme.

### D8. Docker image: one container, multi-arch

- `Dockerfile`, multi-stage: `deps` → `build` (Next.js `output: "standalone"`, engine compiled or transpiled with `transpilePackages`) → `runner`.
- Runner base: **`node:24-bookworm-slim`** (glibc). Alpine is not used because of musl issues with the native modules Prisma may need. The process runs as the non-root `node` user (uid 1000). The README explains how to change the uid with `user:` for Synology volume permissions.
- The runner contains the standalone server, `public/`, `.next/static`, the Prisma schema and migrations, and what is needed to run `prisma migrate deploy` and the seed. The entrypoint runs migrations, then the seed, then `node server.js`.
- Multi-arch: `linux/amd64` + `linux/arm64`, built with `docker buildx`. Both platforms must build. Native modules (Prisma engines or an SQLite driver adapter) must be verified on arm64.
- Healthcheck: `GET /api/health` runs `SELECT 1` on the database and returns `{ status: "ok", version }`. The Dockerfile `HEALTHCHECK` calls it with a short `node -e` script, because there is no curl in slim images.
- Environment variables (none secret): `PORT` (default 3000), `TZ` (default `UTC`), `DATABASE_URL` (default as in D4), `DAY_START_HOUR` (default 0), `LOG_LEVEL` (default `info`), `RESET_AUTH` (default `false`).
- `docker-compose.yml`: build from source, `./data:/data` volume, `PORT`/`TZ` set, `restart: unless-stopped`, healthcheck. A prebuilt-image compose file will be added when an image registry is decided (deferred to M5).
- We do not publish or deploy images. The board deploys.
- *Superseded 2026-12-10 by [ADR 0002](0002-image-publication.md) (ROM-222)*: the image is published on `ghcr.io` from `v*` tags, and `docker-compose.yml` pulls it (no `build:`). Building from source uses `docker-compose.build.yml`. The board still deploys.

### D9. Workflow

- Branching model, worktrees and review: see [CONTRIBUTING.md](../../CONTRIBUTING.md). `main` = released, `develop` = integration, one branch and one worktree per ticket, squash-merged into `develop` by the CTO after review.
- Remote: private GitHub repository `romlugas/gamified-life` (board decision, 2026-12-09). Every ticket is a pull request into `develop`.
- CI: GitHub Actions runs `scripts/check.sh` and builds the Docker image for `linux/amd64` and `linux/arm64` **without pushing it**. A pull request is merged only when CI is green on its last commit. `scripts/check.sh` stays the single entry point, so CI and local runs check the same things.

### D10. Language

- Code, comments and technical documentation in English (company rule). The cahier des charges stays in French as the board's source document.
- UI language: **French** in V1 (board decision, 2026-12-09). Every user-facing string lives in one dictionary module (`apps/web/src/i18n/fr.ts`), never inline in components, so a second locale can be added later without touching them. Template terms are translated (Quêtes, Habitudes, Compétences, Rang, Or, Boutique); "EXP" stays as is.
- Default seeded data (rank names, stat attributes, sample Marketplace items) is in French. Identifiers, enum values and engine event names stay in English.
- Dates and numbers are formatted with the `fr-FR` locale and the server `TZ`.

## Consequences

- The engine can be tested exhaustively without a database or a browser, and it is the single place where game balance changes.
- Two engineers rarely touch the same files: Backend owns `packages/engine` and `apps/web/src/server` + `prisma`, Frontend owns `apps/web/src/app`, `components` and `styles`, DevOps owns the root tooling and Docker files, Designer owns `docs/design` and the assets in `public/models`.
- Server Actions tie mutations to Next.js. This is acceptable because the services are framework-free. A future separate API would only replace the thin action layer.
- The single-tenant model means no multi-user support without a migration. The board confirmed single-player for V1 (one account, one avatar).

## Board decisions (2026-12-09, ROM-186)

1. M0 package approved: this ADR is accepted and M1 starts.
2. Remote repository and CI: private GitHub repository `romlugas/gamified-life`, CI builds and checks, never publishes (D9).
3. UI language: French (D10).
4. Single player: one account and one avatar in V1 (D4).
5. Image registry for a prebuilt-image compose file: deferred to M5. *Decided 2026-12-10: ghcr.io, see [ADR 0002](0002-image-publication.md).*
