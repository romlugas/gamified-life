#!/usr/bin/env bash
# Single entry point for local and CI checks: typecheck, lint, test, build.
set -euo pipefail
cd "$(dirname "$0")/.."

for step in typecheck lint test build; do
  echo "==> npm run $step"
  npm run "$step"
done
echo "==> asset and bundle budgets"
node scripts/check-budgets.mjs
echo "OK: typecheck, lint, test, build, budgets passed"
