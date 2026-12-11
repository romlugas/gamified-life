# Gamified Life

Self-hosted application (Docker / NAS) inspired by the Notion "Gamified Life OS" template, with a Three.js 3D scene. See `docs/cahier-des-charges.md` (in French) and `docs/adr/0001-stack.md`. Development is run by the Paperclip agent team.

## Development

Requires Node.js 24 (see `.nvmrc`).

```bash
npm ci            # install dependencies
npm run dev       # start the web app on http://localhost:3000
scripts/check.sh  # typecheck, lint, test, build
```

`scripts/check.sh` is the single check entry point. GitHub Actions (`.github/workflows/ci.yml`) runs it on every pull request into `develop`/`main` and on every push to them; no secrets, nothing is published. It also enforces the asset and bundle budgets (`scripts/check-budgets.mjs`, after the build): illustrations in `apps/web/public/illustrations` (69 WebP files, avatars ≤ 150 KB, scenes ≤ 300 KB, ≤ 15 MB in total, no missing or extra file), each `.glb` in `apps/web/public/models` ≤ 500 KB and ≤ 3 MB in total, decoders self-hosted in `public/decoders`, no remote decoder URL, and no three.js in the first-load JS of any page other than the 3D dashboard.

End-to-end tests (`e2e.sh` runs in CI as the `e2e` job on every pull request; `e2e-docker.sh` stays manual or release-time):

```bash
scripts/e2e.sh         # Playwright against a production build, fresh temporary database per run
scripts/e2e-docker.sh  # builds the image, seeds data, restarts the container, checks the data persisted
```

`e2e.sh` needs the Playwright Chromium and its system libraries (`npx playwright install --with-deps chromium`, which includes `libnss3 libnspr4 libasound2`). `e2e-docker.sh` needs Docker and the same Chromium; both use temporary data, never `./data`.

## Run with Docker

Requires Docker with the Compose plugin. The public image `ghcr.io/romlugas/gamified-life` (linux/amd64 and linux/arm64) is pulled, nothing is built. Tags: `vX.Y.Z` and `latest`.

```bash
docker compose up -d     # pull and start
docker compose ps        # STATUS becomes "healthy" after a few seconds
```

Open `http://localhost:3000/setup` to create the account. Stop with `docker compose down`; the data stays.

### Portainer (Stacks, Web editor)

1. **Stacks** > **Add stack**, name it `gamified-life`, build method **Web editor**.
2. Paste the content of `docker-compose.yml`.
3. Optional: add the variables below in **Environment variables**.
4. **Deploy the stack**, then open `http://<host>:3000/setup`.

**Variables**:

| Variable      | Default              | Meaning                                                                                        |
| ------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `APP_VERSION` | `latest`             | Image tag (`v1.0.0`, ...). Pin it to control updates.                                          |
| `APP_PORT`    | `3000`               | Published host port.                                                                           |
| `PUID`        | `1000`               | User id the container runs as.                                                                 |
| `GID`         | `1000`               | Group id the container runs as.                                                                |
| `DATA_VOLUME` | `gamified-life-data` | Named volume, or a host folder path (e.g. `/volume1/docker/gamified-life`) mounted on `/data`. |

**Folder permissions**: with the default named volume, Docker creates it owned by uid 1000, so `PUID`/`GID` must stay `1000`/`1000`; changing them would make `/data` unwritable. When `DATA_VOLUME` is a host path, that folder must belong to `PUID:GID` (for example `chown -R 1000:1000 /path`, or set `PUID`/`GID` to the owner: `id <user>` over SSH). The container refuses to start, with a clear log, if `/data` or an existing database file in it is not writable.

**Update**: re-pull the image and recreate the container. In Portainer, open the stack, **Editor**, enable **Re-pull image**, **Update the stack**. With the CLI: `docker compose pull && docker compose up -d`. To move to a version, set `APP_VERSION`. Data is kept.

**Backup**: stop the stack, then archive `/data` through the container, which works for the named volume and for a host folder (Compose prefixes the volume name with the stack name, so do not mount `gamified-life-data` by hand):
`docker run --rm --volumes-from gamified-life -v "$PWD":/backup alpine tar czf /backup/gamified-life-data.tgz -C /data .`
Restore: run the same way with `--user 1000:1000` (your `PUID:GID`) so the files stay writable by the app: `docker run --rm --user 1000:1000 --volumes-from gamified-life -v "$PWD":/backup alpine tar xzf /backup/gamified-life-data.tgz -C /data`. Root-owned files would make the container refuse to start.

**Build from the sources** (development): `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build`.

**Reverse proxy**: pass `X-Forwarded-Proto` (for the Secure cookie) and `X-Forwarded-For`, and keep the original `Host` header (otherwise Server Actions reject the Origin).

**Password reset**: add the environment variable `RESET_AUTH=true` (under `environment:` in the compose), redeploy, open `/setup` and create a new account, then remove it and redeploy. While `RESET_AUTH` is true the account is deleted at **every** start, so do not leave it set. Game data is kept; only the login and its sessions are deleted.

**Time zone and day start**: `TZ` is set under `environment:` in the compose (default `Europe/Paris`; edit it there). It drives the daily rollover. `DAY_START_HOUR` is optional: add it under `environment:` (for example `DAY_START_HOUR: "4"`) to change the hour at which a day starts.
