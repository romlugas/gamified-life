#!/usr/bin/env bash
# Container check: data persisted after a restart. Builds the image, runs it on a temporary
# data folder (never ./data), seeds data, restarts the container, verifies. Needs docker.
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${E2E_DOCKER_PORT:-3101}"
NAME="gamified-life-e2e-$$"
DATA="$(mktemp -d)"
chmod 777 "$DATA"
cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; rm -rf "$DATA"; }
trap cleanup EXIT

docker build -t gamified-life:e2e .
start() {
  docker start "$NAME" >/dev/null 2>&1 || docker run -d --name "$NAME" -e PORT=3000 -e TZ=Europe/Paris \
    -p "127.0.0.1:${PORT}:3000" -v "$DATA:/data" gamified-life:e2e >/dev/null
  for _ in $(seq 1 60); do
    curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1 && return 0
    sleep 1
  done
  docker logs "$NAME" | tail -20
  echo "container did not become healthy" >&2
  return 1
}
run_phase() {
  (cd apps/web && E2E_BASE_URL="http://127.0.0.1:${PORT}" E2E_PHASE="$1" \
    npx playwright test -c e2e-docker/playwright.config.ts)
}

start
run_phase seed
docker restart "$NAME" >/dev/null
for _ in $(seq 1 60); do
  curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1 && break
  sleep 1
done
run_phase verify
echo "OK: data persisted after container restart"
