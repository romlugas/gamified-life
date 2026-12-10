# Gamified Life

Self-hosted application (Docker / NAS) inspired by the Notion "Gamified Life OS" template, with a Three.js 3D scene. See `docs/cahier-des-charges.md` (in French) and `docs/adr/0001-stack.md`. Development is run by the Paperclip agent team.

## Development

Requires Node.js 24 (see `.nvmrc`).

```bash
npm ci            # install dependencies
npm run dev       # start the web app on http://localhost:3000
scripts/check.sh  # typecheck, lint, test, build
```

`scripts/check.sh` is the single check entry point. GitHub Actions (`.github/workflows/ci.yml`) runs it on every pull request into `develop`/`main` and on every push to them; no secrets, nothing is published. It also enforces the asset and bundle budgets (`scripts/check-budgets.mjs`, after the build): each `.glb` in `apps/web/public/models` ≤ 500 KB and ≤ 3 MB in total, decoders self-hosted in `public/decoders`, no remote decoder URL, and no three.js in the first-load JS of any page other than the 3D dashboard.

End-to-end tests (`e2e.sh` runs in CI as the `e2e` job on every pull request; `e2e-docker.sh` stays manual or release-time):

```bash
scripts/e2e.sh         # Playwright against a production build, fresh temporary database per run
scripts/e2e-docker.sh  # builds the image, seeds data, restarts the container, checks the data persisted
```

`e2e.sh` needs the Playwright Chromium and its system libraries (`npx playwright install --with-deps chromium`, which includes `libnss3 libnspr4 libasound2`). `e2e-docker.sh` needs Docker and the same Chromium; both use temporary data, never `./data`.

## Run with Docker

Requires Docker with the Compose plugin. The image is built from source (linux/amd64 and linux/arm64).

```bash
docker compose up -d --build   # build and start
docker compose ps              # STATUS becomes "healthy" after a few seconds
```

Open `http://localhost:3000/setup` to create the account. Stop with `docker compose down`; the data stays.

**Data**: the SQLite database lives in `./data` next to `docker-compose.yml` (mounted on `/data`). Back it up by copying that folder. The container refuses to start, with a clear log, if `/data` or an existing database file in it is not writable.

**Environment variables** (set them in your shell or a `.env` file next to `docker-compose.yml`, or edit `docker-compose.yml`):

| Variable         | Default in compose  | Meaning                                                                              |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------ |
| `PORT`           | `3000`              | Port the app listens on, and the published host port.                                |
| `TZ`             | `Europe/Paris`      | IANA time zone that defines the player's calendar day.                               |
| `DAY_START_HOUR` | `0` (commented)     | Hour the game day starts; `4` makes actions before 04:00 count for the previous day. |
| `RESET_AUTH`     | `false` (commented) | See "Password reset" below.                                                          |

**Synology / NAS permissions**: the container runs as the non-root user `node` (uid 1000). If `./data` belongs to another user, either `chown -R 1000:1000 data` or uncomment `user: "UID:GID"` in `docker-compose.yml` with the owner of the folder and its files (`id <user>` over SSH, or the uid:gid printed in the error log), then `docker compose up -d`.

**Reverse proxy**: pass `X-Forwarded-Proto` (for the Secure cookie) and `X-Forwarded-For`, and keep the original `Host` header (otherwise Server Actions reject the Origin).

**Password reset**: set `RESET_AUTH: "true"` (uncomment it), run `docker compose up -d`, open `/setup` and create a new account, then remove the line and run `docker compose up -d` again. While `RESET_AUTH` is true the account is deleted at **every** start, so do not leave it set. Game data is kept; only the login and its sessions are deleted.
