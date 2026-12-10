# Gamified Life - Test plan

- Owner: QA Engineer. Written for ROM-193 (M1). Update it when a spec or milestone changes.
- Sources: `docs/cahier-des-charges.md` (MVP acceptance criteria), `docs/spec/engine.md` (rules, §7 and §11), ADR 0001 (D7: 2D fallback).

## 1. Test levels

| Level | Tool | Where | Runs in |
|---|---|---|---|
| **Engine unit** | Vitest, coverage gate >= 90 % (currently 100 %) | `packages/engine/src/*.test.ts` | `scripts/check.sh`, CI |
| **Service** | Vitest on a throw-away SQLite file (`server/test-db.ts`) | `apps/web/src/server/**/*.test.ts` | `scripts/check.sh`, CI |
| **e2e** | Playwright, against the production build, French UI | `apps/web/e2e/` (from M2) | CI job (once added) and release check |
| **Smoke (Docker)** | `docker compose up -d --build` on a temporary `./data` | manual / script, per release | release check |
| **Manual** | Exploratory pass: 390 px, keyboard only, themes, slow network | checklist in the release report | release check |

Rules for every level: deterministic (no real clock, no network, no shared state, no test-order dependency), fake test values only, no secret in files. e2e tests use `getByRole` / test ids, or the French strings imported from `apps/web/src/i18n/fr.ts`, never copied text.

## 2. MVP acceptance criteria

| # | Criterion (cahier des charges) | Level(s) | Milestone | Test / status |
|---|---|---|---|---|
| A1 | `docker compose up -d` starts the app | Smoke | M1 | Release check; verified for M1 in ROM-193 |
| A2 | Healthcheck OK | Smoke + service | M1 | `app/api/health/route.test.ts` (service), `docker compose ps` shows `healthy` |
| A3 | Data persists after restart | Smoke | M1 | `down`/`up` on the same `./data`; add an e2e "create habit, restart, still there" at M2 |
| A4 | Ticking a habit creates the transaction | Service + e2e | M2 | `services/habits.test.ts`; e2e E2 |
| A5 | ... and updates EXP, Gold, streak, level | Engine unit + service + e2e | M2 | engine rewards/levels tests, `services/habits.test.ts`, `services/player.test.ts`; e2e E2 |
| A6 | ... and the 3D scene reacts | e2e (+ manual) | M3 | e2e E8 (event bus -> scene/fallback); visual check by hand |
| A7 | A Marketplace purchase debits Gold | Engine unit + service + e2e | M2 | `checkPurchase` tests; service test to add with the Marketplace; e2e E5 |
| A8 | Engine unit tests green | Engine unit | M1 | 181 tests, 100 % coverage |
| A9 | e2e tests green | e2e | M2/M3 | Scenarios of §4 |

## 3. Engine rules (`docs/spec/engine.md` §7) by test level

Engine = pure functions in `packages/engine`. Service = rule enforced and persisted by `apps/web/src/server/services`, with its error code mapped to a French message.

| Rule (§7) | Error code | Engine unit | Service | e2e | Manual |
|---|---|---|---|---|---|
| Execute habit: non-repeatable once per game day | `ALREADY_DONE_TODAY` | `rules.test.ts` | `habits.test.ts` | E2 | |
| Repeatable habit: no limit, SP only for the first run of the day | - | `rewards.test.ts` | `habits.test.ts` | E2 | |
| Archived habit cannot run | `ARCHIVED` | `rules.test.ts` | `habits.test.ts` | | |
| Undo: current game day only, last first | `UNDO_WINDOW_CLOSED` | `rules.test.ts` | `habits.test.ts` | E2 | |
| Reversal writes the exact opposite transaction, no level-up event | - | `rules.test.ts` (`applyEarn` negative) | `habits.test.ts`, `ledger` | | |
| Complete task/quest/skill gives the reward once | `ALREADY_COMPLETED` | `rules.test.ts` | M2 (tasks, quests, skills) | E3 | |
| Quest/skill completable at any progress | - | | M2 | | |
| Reopen reverses the completion | - | | M2 | E3 | |
| Claim login once per game day | `ALREADY_CLAIMED_TODAY` | `rules.test.ts` | `player.test.ts` | E1 | |
| Login streak bonus (day 1, 7, 15) | - | `rewards.test.ts`, `days.test.ts` | `player.test.ts` | | |
| Buy Marketplace item: `gold >= price` | `INSUFFICIENT_GOLD` | `rules.test.ts` | M2 | E5 | |
| Non-repeatable item bought once | `ALREADY_CLAIMED` | `rules.test.ts` | M2 | E5 | |
| Discount code revealed only after purchase | - | | M2 (response payload check) | E5 | |
| Claim Custom Reward: `gold >= price`, repeatable | `INSUFFICIENT_GOLD` | `rules.test.ts` | M2 | E5 | |
| Stat upgrade cost `1 + floor(n/5)`, max level 100 | `INSUFFICIENT_STAT_POINTS`, `MAX_LEVEL` | `rules.test.ts` | M2 | E6 | |
| Negative balance after reversal blocks purchases/upgrades | - | `rules.test.ts` | M2 | | |
| Daily rollover: idempotent, one `STREAK_LOST` per lost streak | - | | `rollover.test.ts`, `jobs/*.test.ts` | | |
| Game day boundary incl. DST (`dayStartHour`, `TZ`) | - | `days.test.ts` | `context.test.ts` | | Docker run with another `TZ` |
| Manual EXP change = ledger `ADJUSTMENT` | - | | `areas.test.ts` | E4 | |
| One ledger row + one notification per action; extra notification for LEVEL_UP / RANK_UP / STREAK_LOST | - | `rules.test.ts` (events order) | `habits.test.ts`, `notifications.test.ts` | E2 | |

Spec §2, §3, §11 (curve rows, ranks, test vectors) are covered at the engine level only; see the M1 report for the line-by-line check.

## 4. Planned Playwright scenarios

Setup for all: fresh temporary `DATA_PATH`, production build on a free port, account created through `/setup` (fake password), `TZ=Europe/Paris`, fixed seed through the app (no direct DB writes), fake clock by the server env if the app exposes one, otherwise assertions that do not depend on the date. Viewports: 1280x800, plus 390x844 for E1, E2, E5, E8. Both Dark and Light theme are exercised by E7.

**M2 (gameplay)**

| ID | Scenario |
|---|---|
| E0 | First run: `/` redirects to `/setup`, account created, redirected to dashboard. Wrong password on `/login` shows an error; after the rate limit, a clear message. Logout, login again. |
| E1 | Daily login: claim gives 20 EXP / 10 Gold; the button is disabled after; dashboard shows streak 1. |
| E2 | Habit: create, tick, EXP/Gold/streak/level update and a toast appears; the Transaction list has one row; tick again is refused (non-repeatable); undo restores the totals; repeatable habit second run gives 0 stat points. Level-up toast and rank-up toast when crossing the threshold (use a high Manual EXP adjustment to get there fast). |
| E3 | Task / Quest / Skill: create, complete once, reward received, reopen reverses it; quest progress follows linked tasks. |
| E4 | Life Area: create, edit colour and purpose, Manual EXP change creates an adjustment; area level and gauge update; archive hides it. |
| E5 | Marketplace and Custom Rewards: buy with too little Gold shows the "not enough Gold" message; with enough Gold the balance drops by the price and the discount code appears only afterwards; non-repeatable item cannot be bought twice. |
| E6 | Stat points: wallet shows points from habits; upgrade an attribute; refused when the wallet is too low. |
| E7 | Settings: change theme (Dark, Light, Fantasy, Cyberpunk) and reload, no flash of the wrong theme; rename a rank. |
| E9 | Persistence: create data, `docker compose restart`, data and session behaviour as expected; `RESET_AUTH=true` keeps game data and forces `/setup`. (Smoke script, not Playwright.) |

**M3 (3D)**

| ID | Scenario |
|---|---|
| E8 | Scene reacts to events: tick a habit, the level-up / gold / streak effect starts (test hook or DOM marker exposed by the scene wrapper), and stops. |
| E10 | **2D fallback without WebGL** (the e2e baseline, ADR D7): launch Chromium with WebGL disabled (`--disable-gpu --disable-webgl --disable-webgl2`, or `addInitScript` making `getContext('webgl2'|'webgl')` return `null`). The dashboard shows the 2D avatar card and one gauge per Life Area with the right level and EXP; no console error; habit tick updates the 2D view and shows the CSS/SVG effect. |
| E11 | Setting "3D scene: on / off / auto": `off` shows the 2D view even with WebGL; `auto` falls back without WebGL; the choice survives a reload. |
| E12 | Reduced motion: `reducedMotion: 'reduce'` with setting `auto` gives no animation; `on` / `off` override the browser. |
| E13 | With WebGL (headless Chromium with SwiftShader): the canvas is present, loaded lazily (no Three.js request on `/login`), and no console error. |
| E14 | 3D Marketplace: stalls are clickable, locked items greyed, keyboard access to the same list in 2D. |
| E15 | Mobile 390 px: no horizontal scroll on the dashboard, scene and Marketplace; touch targets reachable. |
| E16 | Accessibility smoke (axe) on dashboard, habits, Marketplace in Dark and Light. |

Not in Playwright, kept manual: visual quality of the 3D scene, FPS cap on a real phone, comparison with `docs/design`.

## 5. Release checklist (every milestone)

1. `scripts/check.sh` on the head of `develop` (typecheck, lint, test, build), plus the CI multi-arch build log.
2. Engine coverage >= 90 % and spec tables unchanged.
3. Docker smoke: build, `healthy`, `/setup`, persistence after `down`/`up`, `RESET_AUTH=true`, data folder owned by another uid.
4. README "Run with Docker" followed word for word.
5. Playwright suite (from M2).
6. Exploratory pass: 390 px, keyboard only, Dark/Light/Fantasy/Cyberpunk, empty state, server down.
7. Report in `docs/qa/` with the tested commit and a verdict.
