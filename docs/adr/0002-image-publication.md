# ADR 0002 - Public image on ghcr.io and a pull-only compose file

- Status: Accepted (board request on ROM-222, 2026-12-10).
- Date: 2026-12-10
- Deciders: board (publish a public image, compose without build), CTO (everything below)
- Supersedes: ADR 0001 D8 "We do not publish or deploy images" and the "build from source" compose; board decision 5 of ROM-186 (registry deferred to M5).

## Context

The board deploys with Portainer (Stacks, Web editor) on a NAS. Building from source on the NAS is slow and needs the whole repository. The board asked for a public prebuilt image and a compose file that only pulls it. Deployment itself stays with the board.

## Decision

- **Registry**: `ghcr.io/romlugas/gamified-life`, public, linux/amd64 + linux/arm64. Tags: `vX.Y.Z` (immutable by convention) and `latest`.
- **Publisher**: `.github/workflows/publish.yml`, the only workflow allowed to push images.
  - Triggers: a pushed `v*` tag, or a manual `workflow_dispatch` with `ref` (an existing `vX.Y.Z` tag) and `latest` (boolean, default `true`). Never on pull requests or branch pushes.
  - The ref must match `^v[0-9]+\.[0-9]+\.[0-9]+$` before checkout. A manual run rebuilds an existing tag without moving or recreating it; set `latest=false` when republishing an old version.
  - Credentials: `GITHUB_TOKEN` with `contents: read` and `packages: write` only. No other secret.
  - `workflow_dispatch` only runs from the default branch (`main`), so the workflow is usable after the first release that contains it.
- **CI** (`ci.yml`) is unchanged: it builds both platforms without pushing.
- **Compose**: `docker-compose.yml` has no `build:` line. It pulls `ghcr.io/romlugas/gamified-life:${APP_VERSION:-latest}`, runs as `${PUID:-1000}:${GID:-1000}`, publishes `${APP_PORT:-3000}:3000`, sets `TZ`, and mounts `${DATA_VOLUME:-gamified-life-data}` on `/data` (named volume by default, or a host path). The image `HEALTHCHECK` is the only healthcheck.
- **Build from source** (development, scripts): `docker-compose.build.yml` override. `scripts/e2e-docker.sh` and CI call `docker build` directly.
- **Package visibility** is a GitHub setting. If ghcr creates the package as private, the board switches it to public in the package settings. Agents do not work around it.
- **Who publishes**: the CTO, after the board's explicit yes on the release ticket (same gate as the merge into `main` and the tag). Agents never deploy.

## Consequences

- Updating on the NAS is a re-pull (`APP_VERSION` pins a version).
- With the default named volume, `/data` is owned by uid 1000 (the image `chown`s it), so `PUID`/`GID` stay `1000`. With a host path, the folder must belong to `PUID:GID`.
- Backups go through the container (`--volumes-from gamified-life`), because Compose and Portainer prefix the named volume with the stack name. See the README.
- A release now produces a public artifact: QA "OK to release" on the release commit stays mandatory before tagging.
