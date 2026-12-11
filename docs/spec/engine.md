# Engine specification (V1)

- Status: Proposed (M0, ROM-186)
- Owner: CTO. Implemented by `packages/engine` (see [ADR 0001](../adr/0001-stack.md), D2).
- The Notion template's formulas are not public. Everything below is our own design, chosen so that a regular player (definition below) reaches visible milestones every few days at first and every few months later.
- Every number here is a **default** in `DEFAULT_CONFIG`. The app may override it through settings. Changing a default is a spec change and needs a ticket.

**Reference player** (used to calibrate the curves): 4 habits, 3 tasks and 1 daily login per day, at Normal/Medium difficulty. That is about **520 EXP per day** for the player and about **100 EXP per day** per Life Area (5 areas).

## 1. Conventions

- All amounts (EXP, Gold, stat points) are **integers**.
- Multipliers are integer **percentages** (`150` = ×1.5) so the arithmetic stays exact.
- `roundHalfUp(x)`: round to the nearest integer, with .5 going up (`Math.round` for positive values). An amount is rounded **once**, after all multipliers:
  `amount = roundHalfUp(base × m1 × m2 / 10000)` (two percentage multipliers), computed as an integer numerator divided by `10000`.
- A **game day** is a `YYYY-MM-DD` string: the local calendar date of `instant` in the configured IANA time zone (`TZ`), minus one day when the local wall-clock hour is before `dayStartHour`. The boundary is always `dayStartHour:00` local time, including on DST-change days. Signature: `gameDay(instant: Date, timeZone: string, dayStartHour: number): string`. `yesterday(day)` and `daysBetween(a, b)` work on these strings (calendar arithmetic, no time zone).

## 2. Level curves

One curve shape for the player and for each Life Area, with different parameters:

```
expToNext(L)    = roundHalfUp(base × L^exponent)          for L ≥ 1
cumulativeExp(L) = Σ expToNext(k) for k = 1 .. L-1          (cumulativeExp(1) = 0)
levelFromExp(E) = the largest L with cumulativeExp(L) ≤ E   (E < 0 → level 1)
progress        = (E - cumulativeExp(L)) / expToNext(L)     (0 ≤ progress < 1)
```

| Curve | base | exponent |
|---|---|---|
| Player | 25 | 1.5 |
| Life Area | 10 | 1.5 |

There is no level cap. `levelFromExp` returns `{ level, expIntoLevel, expForNext, progress }`.

**Player curve** (days computed at 520 EXP/day):

| Level | EXP to next level | Cumulative EXP to reach it | Reference player |
|---|---|---|---|
| 1 | 25 | 0 | start |
| 2 | 71 | 25 | first action |
| 3 | 130 | 96 | day 1 |
| 4 | 200 | 226 | day 1 |
| 5 | 280 | 426 | day 1 |
| 10 | 791 | 2,777 | ~5 days |
| 15 | 1,452 | 8,001 | ~15 days |
| 20 | 2,236 | 16,784 | ~1 month |
| 25 | 3,125 | 29,703 | ~2 months |
| 30 | 4,108 | 47,257 | ~3 months |
| 40 | 6,325 | 98,049 | ~6 months |
| 50 | 8,839 | 172,379 | ~11 months |
| 65 | 13,101 | 334,105 | ~1.8 years |
| 80 | 17,889 | 563,518 | ~3 years |
| 100 | 25,000 | 987,533 | ~5 years |

**Life Area curve** (days computed at 100 EXP/day in that area):

| Level | EXP to next level | Cumulative EXP to reach it | Reference player |
|---|---|---|---|
| 1 | 10 | 0 | start |
| 2 | 28 | 10 | first action |
| 5 | 112 | 170 | ~2 days |
| 10 | 316 | 1,110 | ~11 days |
| 15 | 581 | 3,200 | ~1 month |
| 20 | 894 | 6,714 | ~2 months |
| 30 | 1,643 | 18,904 | ~6 months |
| 40 | 2,530 | 39,222 | ~13 months |
| 50 | 3,536 | 68,955 | ~2 years |

The engine tests must check every row of these two tables.

## 3. Ranks

The player's rank comes from the **player level**. There are 10 tiers. The player can rename them (the `Rank` table holds names and thresholds). Thresholds must be strictly increasing and tier 1 must start at level 1.

| Tier | Min. player level | Default name (seeded, FR) | English reference | Reference player |
|---|---|---|---|---|
| 1 | 1 | Novice | Novice | start |
| 2 | 5 | Apprenti | Apprentice | day 1 |
| 3 | 10 | Aventurier | Adventurer | ~5 days |
| 4 | 15 | Explorateur | Explorer | ~15 days |
| 5 | 20 | Vétéran | Veteran | ~1 month |
| 6 | 30 | Élite | Elite | ~3 months |
| 7 | 40 | Champion | Champion | ~6 months |
| 8 | 50 | Maître | Master | ~11 months |
| 9 | 65 | Grand maître | Grandmaster | ~1.8 years |
| 10 | 80 | Légende | Legend | ~3 years |

The UI is in French (ADR 0001, D10), so the seed writes the French names. Tests use tier numbers, not names.

`rankForLevel(level, ranks)` returns the highest tier whose `minLevel ≤ level`. The 3D avatar changes with the tier (the Designer may group tiers in pairs: 1-2, 3-4, 5-6, 7-8, 9-10).

## 4. Difficulty multipliers

| Habit / Quest / Skill difficulty | Multiplier | | Task difficulty | Multiplier |
|---|---|---|---|---|
| Easy | 50 % | | Easy | 50 % |
| Normal | 100 % | | Medium | 100 % |
| Hard | 150 % | | Hard | 150 % |
| God Mode | 250 % | | Focus | 200 % |

The same multiplier applies to EXP and to Gold.

## 5. Rewards per action

`diff` = difficulty multiplier (§4). `streakBonus` = streak multiplier (§6). Tasks, quests and skills have no Gold field: their base Gold is `baseGold = roundHalfUp(baseExp × goldPerExpPct / 100)` with `goldPerExpPct = 10`, e.g. 10 Gold for a 100-EXP task.

| Action | EXP | Gold | Stat points | Area |
|---|---|---|---|---|
| **Execute** a habit | `roundHalfUp(habitExp × diff × streakBonus)` | `roundHalfUp(habitGold × diff × streakBonus)` | 1 for the first execution of the game day, else 0 | habit's area |
| **Complete** a task | `roundHalfUp(taskExp × diff)` | `roundHalfUp(baseGold × diff)` | Easy 1, Medium 1, Hard 2, Focus 3 | task's area |
| **Complete** a quest | `roundHalfUp(questExp × diff)` | same rule as task | Easy 3, Normal 5, Hard 8, God Mode 12 | quest's area |
| **Master** a skill | `roundHalfUp(skillExp × diff)` | same rule as task | Easy 5, Normal 10, Hard 15, God Mode 25 | skill's area |
| **Login** (daily check-in) | `roundHalfUp(avatar.loginExp × loginBonus)` | `roundHalfUp(avatar.baseGold × loginBonus)` | 0 | none |
| **Manual EXP** change on an area | `newManualExp - oldManualExp` (may be negative) | 0 | 0 | that area |

Defaults for the base values (editable per entity, allowed range 0 to 100,000):

| Field | Default |
|---|---|
| `habitExp` / `habitGold` | 50 / 5 |
| `taskExp` | 100 |
| `questExp` | 500 |
| `skillExp` | 1000 |
| Avatar `loginExp` / `baseGold` (Login Gold) | 20 / 10 |

Totals:
- **Player EXP** = sum of `exp` over all transactions (including Login and Manual EXP).
- **Area EXP** = sum of `exp` over the transactions linked to that area. This includes Manual EXP, which is recorded as an `ADJUSTMENT` transaction so the ledger stays the single source of truth.
- **Area Gold** = sum of the `gold` earned in that area (Earn transactions only).
- **Gold balance** = sum of `gold` over all transactions (Spend rows are negative).
- **Stat point wallet** = sum of `statPoints` over all transactions minus the sum of `cost` over all `StatTransaction` rows.

## 6. Streaks

A streak is the number of **consecutive game days**, ending today or yesterday, with at least one qualifying event:
- **Login streak**: days with a Login claim.
- **Habit streak**: days with at least one execution of that habit.

```
streakFromDays(days: sorted distinct game days, today): number
  - if the last day is neither today nor yesterday → 0
  - otherwise count back from the last day while each previous day exists
```

The cached values (`Avatar.loginStreak`, `Habit.streak`) are only a cache. Reads apply the "today or yesterday" rule, so a missed rollover never shows a wrong streak (ADR D6).

Streak bonus, using the streak **including the current action's day** (`s ≥ 1`):

| Streak | Step | Max steps | Bonus |
|---|---|---|---|
| Login | +10 % per day after the first | 10 | `100 + 10 × min(s-1, 10)` % → ×1.0 on day 1, ×2.0 from day 11 |
| Habit | +5 % per day after the first | 10 | `100 + 5 × min(s-1, 10)` % → ×1.0 on day 1, ×1.5 from day 11 |

**Daily rollover** (ADR D6): `rollover(today)` sets to 0 every cached streak (login and each habit) whose last day is before yesterday. It creates one `STREAK_LOST` notification for each streak that was greater than 0, then stores `lastRolloverDay = today`. Running it twice for the same day changes nothing. After downtime, one run is enough, because the rule only compares the last day with yesterday.

## 7. Action rules and errors

The engine returns typed errors. The services map them to user messages.

| Action | Rule | Error code |
|---|---|---|
| Execute habit | A non-repeatable habit runs at most once per game day. A repeatable habit has no limit, but only the first execution of the day gives a stat point. Archived habits cannot run. | `ALREADY_DONE_TODAY`, `ARCHIVED` |
| Undo habit | Only executions from the **current game day** can be undone (the last one first). This keeps past streak bonuses fixed. | `UNDO_WINDOW_CLOSED` |
| Complete task / quest / skill | Moving the stage to `Completed` (or "Master" for a skill) gives the reward once. A quest or skill can be completed whatever its progress. | `ALREADY_COMPLETED` |
| Reopen task / quest / skill | Moving out of `Completed` reverses the completion transaction. | - |
| Claim login | Once per game day. | `ALREADY_CLAIMED_TODAY` |
| Buy a Marketplace item | `gold ≥ price`. A non-repeatable item can be bought once. The discount code is only sent to the client after the purchase. | `INSUFFICIENT_GOLD`, `ALREADY_CLAIMED` |
| Claim a Custom Reward | `gold ≥ price`. Repeatable by default. | `INSUFFICIENT_GOLD` |
| Upgrade a stat attribute | Cost to go from level `n` to `n+1` = `1 + floor(n / 5)` stat points (1 point for levels 0-4, 20 points for levels 95-99, 1,050 points from 0 to 100). Maximum level 100. Not reversible. | `INSUFFICIENT_STAT_POINTS`, `MAX_LEVEL` |

**Reversals** (undo or reopen) write one transaction with the exact opposite amounts of the original (`reversalOfId` set). Nothing is recomputed. A reversal can make the Gold balance or the stat point wallet negative. That is accepted (the player owes it), but purchases and upgrades are refused while the balance is too low. A reversal never produces a level-up event. Levels and ranks may go down silently.

Progress shown on quests and skills = linked tasks in `Completed` / all linked tasks (0 % when there are none). It does not change rewards.

## 8. Domain events

Every engine action returns `{ reward, events }`. The client uses events for toasts, sounds and the 3D scene. Order: gains, then level/rank changes, then streak.

| Event | Payload |
|---|---|
| `EXP_GAINED` | `{ amount, areaId? }` |
| `GOLD_GAINED` / `GOLD_SPENT` | `{ amount }` |
| `STAT_POINTS_GAINED` | `{ amount }` |
| `LEVEL_UP` | `{ scope: "player" \| "area", areaId?, from, to }` (one event even when several levels are gained) |
| `RANK_UP` | `{ from, to, name }` |
| `STREAK_UPDATED` | `{ kind: "login" \| "habit", habitId?, streak, bonusPct }` |
| `STREAK_LOST` | `{ kind, habitId?, previous }` (rollover only) |
| `ITEM_PURCHASED` | `{ kind: "market" \| "reward", itemId, price }` |
| `STAT_UPGRADED` | `{ attributeId, from, to, cost }` |
| `REVERSED` | `{ transactionId }` |

Each Execute / Complete / Master / Claim / Login / Buy / Upgrade / Undo action creates **one ledger row** (`Transaction`, or `StatTransaction` for Upgrade) and **one `Notification`**. `LEVEL_UP`, `RANK_UP` and `STREAK_LOST` each create one more notification.

## 9. Engine API (contract for `packages/engine`)

```ts
gameDay(instant: Date, timeZone: string, dayStartHour: number): string
expToNext(level: number, curve: Curve): number
cumulativeExp(level: number, curve: Curve): number
levelFromExp(exp: number, curve: Curve): LevelInfo
rankForLevel(level: number, ranks: RankDef[]): RankDef
streakFromDays(days: string[], today: string): number
streakBonusPct(streak: number, rule: StreakRule): number
habitReward(input, config): Reward          // { exp, gold, statPoints }
taskReward(input, config): Reward
questReward(input, config): Reward
skillReward(input, config): Reward
loginReward(input, config): Reward
statUpgradeCost(level: number, config): number
applyEarn(state: PlayerState, reward: Reward, areaId: string | null, config): { state, events }
checkPurchase(gold: number, price: number, alreadyClaimed: boolean, repeatable: boolean): Result
checkStatUpgrade(wallet: number, level: number, config): Result
DEFAULT_CONFIG: EngineConfig
```

`PlayerState` = `{ totalExp, gold, statPoints, areas: Record<areaId, { exp }> }`. `applyEarn` returns the new state and the events (`EXP_GAINED`, `GOLD_GAINED`, `LEVEL_UP`, `RANK_UP`...). The services persist the result.

## 10. Data model (conceptual, for the Prisma schema)

Single tenant: no `userId` on game tables. `id`s are cuid strings. Timestamps `createdAt`/`updatedAt` everywhere. Enum-like fields are strings checked by TypeScript unions and zod if the Prisma version does not support enums on SQLite.

| Entity | Main fields |
|---|---|
| `User` | `username`, `passwordHash` (scrypt, with its parameters) - at most one row |
| `Session` | `id` (random token), `expiresAt`, `lastSeenAt` |
| `Setting` | `key`, `value` (JSON): `theme` (`dark` \| `light` \| `fantasy` \| `cyberpunk`), `sceneMode` (`auto` \| `on` \| `off`), `reducedMotion` (`auto` \| `on` \| `off`, default `auto`: `auto` follows the browser's `prefers-reduced-motion`, `on` always reduces motion, `off` never does), `confirmStatUpgrade` (boolean, default `true`: ask for a confirmation before spending stat points; the "Ne plus demander" checkbox of the Stats screen clears it), `avatar.character` (`lena` \| `sana` \| `idris` \| `mael`; absent = not chosen yet, which sends the player to the choice screen; an unknown stored value reads as absent; ADR 0003 D5), `engineOverrides` (engine config overrides, merged key by key over `DEFAULT_CONFIG`; the ranks are not part of it, they live in `Rank`), `lastRolloverDay` |
| `Avatar` | singleton: `name`, `primaryColor`, `secondaryColor`, `loginExp`, `baseGold`; caches `totalExp`, `gold`, `statPoints`, `loginStreak`, `lastLoginDay` |
| `Rank` | `tier` (1-10, unique), `name`, `minLevel` |
| `LifeArea` | `name`, `purpose`, `barColor`, `icon`, `manualExp`, `sortOrder`, `archived`; caches `totalExp`, `totalGold` |
| `Habit` | `name`, `lifeAreaId?`, `difficulty` (EASY/NORMAL/HARD/GOD_MODE), `habitExp`, `habitGold`, `repeatable`, `color`, `archived`; caches `streak`, `lastDoneDay` |
| `HabitLog` | `habitId`, `gameDay`, `transactionId` |
| `Task` | `title`, `notes`, `difficulty` (EASY/MEDIUM/HARD/FOCUS), `taskExp`, `stage` (CAPTURE/PENDING/ADVANCING/COMPLETED), `due?`, `completedAt?`, `lifeAreaId?`, `questId?`, `skillId?`, `customRewardId?`, `completionTransactionId?` |
| `SubTask` | `taskId`, `title`, `done`, `sortOrder` (a checklist with no reward) |
| `Quest` | `title`, `description`, `deadline?`, `stage` (CAPTURE/QUEUED/ADVANCING/COMPLETED), `difficulty`, `questExp`, `lifeAreaId?`, `completedAt?`, `completionTransactionId?` |
| `Skill` | same as `Quest`, with `skillExp`, `masteredAt?` |
| `MarketItem` | `name`, `description`, `price`, `discountCode?`, `repeatable` (default false), `claimedAt?` |
| `CustomReward` | `name`, `description`, `price`, `repeatable` (default true), `icon` |
| `Transaction` | `createdAt`, `gameDay`, `direction` (EARN/SPEND), `source` (HABIT/TASK/QUEST/SKILL/LOGIN/REWARD/MARKET/ADJUSTMENT), `sourceId?`, `lifeAreaId?`, `exp`, `gold`, `statPoints`, `label`, `reversalOfId?` |
| `Notification` | `kind`, `title`, `body`, `exp`, `gold`, `readAt?`, `transactionId?` |
| `StatAttribute` | `name`, `description`, `color`, `level` (0-100), `sortOrder` (seeded in French: Force, Intelligence, Sagesse, Charisme, Vitalité, Discipline) |
| `StatTransaction` | `attributeId`, `fromLevel`, `toLevel`, `cost` |

Each Habit, Task, Quest and Skill belongs to **at most one** Life Area. The link from a Task to a Custom Reward is informational in V1 ("what I will treat myself to"). It does not unlock or pay anything automatically.

## 11. Test vectors

The engine's unit tests must include at least these cases (default config):

| Case | Expected |
|---|---|
| Habit Normal, 50 EXP / 5 Gold, streak 1 | +50 EXP, +5 Gold, +1 SP |
| Same habit, streak 5 (bonus 120 %) | +60 EXP, +6 Gold |
| Habit Hard, streak 11 (150 % × 150 %) | +113 EXP (112.5 rounded up), +11 Gold (11.25) |
| Repeatable habit, 2nd execution of the day | full EXP/Gold, 0 SP |
| Task Focus, 100 EXP | +200 EXP, +20 Gold, +3 SP |
| Task Easy, 100 EXP | +50 EXP, +5 Gold, +1 SP |
| Quest Hard, 500 EXP | +750 EXP, +75 Gold, +8 SP |
| Skill God Mode, 1000 EXP | +2500 EXP, +250 Gold, +25 SP |
| Login day 1 / day 7 / day 15 | +20 EXP +10 Gold / +32 EXP +16 Gold / +40 EXP +20 Gold |
| Player at 400 EXP gains 50 | `LEVEL_UP` player 4 → 5 and `RANK_UP` 1 → 2 (Apprentice) |
| Player at 0 EXP gains 3,000 | one `LEVEL_UP` 1 → 10, `RANK_UP` 1 → 3 |
| `levelFromExp(2777, player)` / `levelFromExp(2776, player)` | level 10 / level 9 |
| `statUpgradeCost(0)`, `(4)`, `(5)`, `(99)` | 1, 1, 2, 20 |
| Buy 300-Gold item with 299 Gold | `INSUFFICIENT_GOLD` |
| `streakFromDays(["2026-12-07","2026-12-08"], "2026-12-09")` | 2 |
| `streakFromDays(["2026-12-06","2026-12-07"], "2026-12-09")` | 0 |
| `gameDay(2026-12-09T02:30:00Z, "Europe/Paris", 4)` | `"2026-12-08"` (03:30 local, before the 04:00 boundary) |
| `gameDay(2026-03-29T01:30:00Z, "Europe/Paris", 0)` (DST change) | `"2026-03-29"` |
| `gameDay(2026-03-29T02:30:00Z, "Europe/Paris", 4)` (DST spring) | `"2026-03-29"` (04:30 CEST, after the boundary) |
| `gameDay(2026-10-25T02:30:00Z, "Europe/Paris", 4)` (DST autumn) | `"2026-10-24"` (03:30 CET, before the boundary) |
