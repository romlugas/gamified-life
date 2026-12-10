# V1 acceptance report (M0-M3)

- Tested commit: `1a89989` (head of `develop`: "ROM-204 3D Marketplace stalls with 2D fallback (#34)") plus one QA commit adding `apps/web/e2e/06-scene.spec.ts` (`47da584`).
- Date: 2026-12-10. Ticket: ROM-206.

## Results

| Step | Result | Detail |
|---|---|---|
| `scripts/check.sh` (typecheck, lint, test, build, budgets) | Passed | exit 0; models 209912 B, 15 non-dashboard routes within budget |
| Playwright e2e, 25 tests (20 existing + 5 new) | Passed | Run in the official Playwright container (see "Environment") |
| Image build linux/amd64 | Passed | `docker buildx build --platform linux/amd64`, exit 0 |
| Image build linux/arm64 | Passed | `docker buildx build --platform linux/arm64`, exit 0 (emulated, build only, not run) |
| `docker compose up -d --build` | Passed | container `healthy`, `/api/health` returns `{"status":"ok"}`, runs as user `node` |
| Persistence after `docker compose restart` | Passed | account and Life Area created before restart are present after; `/setup` returns 404 (`apps/web/e2e-docker`) |

## MVP criteria (docs/cahier-des-charges.md, test-plan A-table)

| Criterion | Covered by | Result |
|---|---|---|
| `docker compose up -d` starts the app, healthcheck OK | compose run above | Passed |
| Data persisted after restart | e2e-docker seed/verify | Passed |
| Ticking a habit creates the transaction, updates EXP/Gold/streak/level | engine and service tests; e2e `02-habits` (Gold, History, dashboard, undo) | Passed |
| The scene reacts | 2D: `Scene2D.test.ts` (`data-fx` markers) and e2e E10; 3D: canvas present (E13). The visual quality of the 3D effects was not judged by eye | Passed (automated part) |
| A Marketplace purchase debits Gold | e2e `04-shop` (debit, code revealed, unaffordable refused, server refuses stale page) | Passed |
| Engine unit tests and e2e green | check.sh + e2e | Passed |

## Added in this ticket (`06-scene.spec.ts`)

- E10: WebGL disabled: 2D scene with one gauge per Life Area, no canvas, no console error, a habit tick still raises Gold.
- E11: setting "Désactivée" gives the 2D scene even with WebGL, and survives a reload.
- E13: setting "Activée" with WebGL (software rendering): one canvas, no console error, no canvas on `/login`.
- Theme switch (4 themes, persists after reload) was already covered by E5 in `04-shop-stats-history.spec.ts`; no duplicate added.

## Not run, or only partly covered (stated plainly)

- Manual passes by eye were NOT done in this run: mobile 390 px layout quality, FPS cap on a phone, keyboard-only walk, visual comparison of the 4 themes with `docs/design`. Automated substitutes: `05-mobile-overflow` (no horizontal overflow, 360/375/390 px, all 4 themes, 7 screens) passed. No axe accessibility run exists (E16 of the test plan is not implemented).
- Daily rollover: covered by unit tests (`rollover.test.ts`, `rollover-scheduler.test.ts`, toast and 2D "lost" markers) which passed in check.sh. The job was NOT run against the container with a shifted clock.
- The arm64 image was built but not run.
- E8 (event bus to scene), E12 (reduced motion), E14 (3D Marketplace keyboard/click), E16 (axe) of `docs/qa/test-plan.md` have no e2e yet.

## Environment notes

- The host lacks Chromium system libraries (`libnspr4`, no sudo), so `scripts/e2e.sh` fails here with exit 127 before any test runs. I ran the same suite in `mcr.microsoft.com/playwright:v1.65.2-noble`, with Node 24.22.3 put first on PATH because the image's Node 26 does not match the `better-sqlite3` binary built on the host. CI is unaffected. Proposal: a `scripts/e2e-container.sh` wrapper for hosts like this one.
- Reading the bind mount from Docker Desktop failed with `ENOMEM` on 2 of 6 runs; a plain re-run passed. Not a product bug.

## Bugs found

None.

## Verdict

**OK to release**, on the automated evidence above, with the manual passes listed under "Not run" left to the board or a follow-up run.
