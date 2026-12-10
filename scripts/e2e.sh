#!/usr/bin/env bash
# Playwright smoke suite against the production build and a throw-away SQLite database.
# Usage: scripts/e2e.sh   (E2E_PORT overrides the port, default 3100). Never touches ./data.
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build
cd apps/web
npx playwright install chromium
npx playwright test
