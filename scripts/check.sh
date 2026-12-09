#!/usr/bin/env bash
# Single entry point for local and CI checks: typecheck, lint, test, build.
set -euo pipefail
cd "$(dirname "$0")/.."

for step in typecheck lint test build; do
  echo "==> npm run $step"
  npm run "$step"
done
echo "OK: typecheck, lint, test, build passed"
