# Server layer (`apps/web/src/server`)

Owner: Backend. Read by Frontend. Design: [ADR 0001](../../../../docs/adr/0001-stack.md) D3, D6;
rules: [engine specification](../../../../docs/spec/engine.md).

```
actions/    "use server" files: session check, call one service, revalidate, wrap the result
services/   framework-free domain functions, one database transaction each
jobs/       the daily rollover scheduler (started by instrumentation.ts)
auth/       single account and sessions (ROM-190)
```

## How to call it

- **Reads** (Server Components): call the services directly with a context:
  `const ctx = createContext(getDb()); const dashboard = await getDashboard(ctx);`
  Read services return plain data and throw `ServiceError` on a bad id. Layouts and pages must call
  `requireSession()` first (`server/auth/next`).
- **Mutations** (client components): import the server actions from `server/actions/*`. They always
  return an `ActionResult`, never throw for a business error:

```ts
type ActionResult<T> =
  | { ok: true; data: T; events: DomainEvent[] }
  | {
      ok: false;
      error: { code: ServiceErrorCode; message: string; fieldErrors?: Record<string, string[]> };
    };
```

- `events` are the engine's domain events (spec §8). Pass them to the toast system and the 3D scene.
  They are only present on actions that change the game state.
- `error.message` is a French sentence that can be shown as is. `error.code` is stable, use it to
  branch. `fieldErrors` (only for `VALIDATION`) maps a field name to messages.
- Without a session, an action redirects to `/login` (or `/setup`), like a page.
- Every successful action calls `revalidatePath("/", "layout")`: Server Components re-read the new
  state, so the client only needs `router.refresh()` when it also changes local state. The result
  carries a `snapshot` (new totals) when the UI wants to animate before the refresh.
- Payloads are validated with zod inside the services (an action is a public endpoint, the TypeScript
  types are not a guarantee). Unknown keys are rejected. Strings are trimmed.

### Error codes

| Code                    | When                                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `VALIDATION`            | Invalid payload (`fieldErrors` says which fields) or unknown Life Area in a habit                          |
| `NOT_FOUND`             | Unknown id                                                                                                 |
| `NOT_SET_UP`            | The seed has not run (no avatar)                                                                           |
| `ALREADY_DONE_TODAY`    | Non-repeatable habit already done this game day                                                            |
| `ARCHIVED`              | Executing an archived habit                                                                                |
| `ALREADY_CLAIMED_TODAY` | Daily login already claimed this game day                                                                  |
| `UNDO_WINDOW_CLOSED`    | Undo of an execution from a previous game day                                                              |
| `NOTHING_TO_UNDO`       | Undo of a habit that has no execution                                                                      |
| `NOT_COMPLETED`         | Reopening a task, quest or skill that is not completed                                                     |
| `ALREADY_REVERSED`      | Reversing a ledger row twice (internal)                                                                    |
| `HAS_HISTORY`           | Deleting an area or habit that has ledger rows (archive it instead), or a stat attribute that was upgraded |
| `INTERNAL`              | Anything unexpected (logged on the server, no detail returned)                                             |

The engine's codes `ALREADY_COMPLETED` (completing a task, quest or skill twice), `ALREADY_CLAIMED` (a one-off
Marketplace item or Custom Reward), `INSUFFICIENT_GOLD`, `INSUFFICIENT_STAT_POINTS` and `MAX_LEVEL` are used by
the actions below, with French messages.

### Conventions

- Amounts are integers. A `Reward` is `{ exp, gold, statPoints }`. Gold is displayed as "Or".
- Days are `YYYY-MM-DD` game days (`TZ` and `DAY_START_HOUR`). Instants in notifications are ISO 8601 strings (UTC).
- `level` objects (`LevelInfo`) are `{ level, expIntoLevel, expForNext, progress }` with `0 <= progress < 1`.
- `snapshot` = `{ player: { totalExp, gold, statPoints, level }, area: { id, totalExp, level } | null }`, the totals after the action.
- Streaks are always the "today or yesterday" value (0 when broken), never the raw cache.

## Reads (services)

| Function                                                                                            | Returns                                                                    |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `getDashboard(ctx)`                                                                                 | `DashboardDto` (below)                                                     |
| `listAreas(ctx, { includeArchived? })`                                                              | `AreaDto[]` in display order                                               |
| `listHabits(ctx, { includeArchived? })` / `getHabit(ctx, id)`                                       | `HabitDto[]` / `HabitDto` with today's state                               |
| `listNotifications(ctx, { limit?, cursor?, unreadOnly? })`                                          | `{ items: NotificationDto[], nextCursor, unreadCount }`                    |
| `countUnread(ctx)`                                                                                  | number                                                                     |
| `listTasks(ctx, { stage?, lifeAreaId?, questId?, skillId?, customRewardId? })` / `getTask(ctx, id)` | `TaskDto[]` (creation order; `stage` is one stage or an array) / `TaskDto` |
| `listQuests(ctx)` / `getQuest(ctx, id)`                                                             | `QuestDto[]` / `QuestDto` with its progress                                |
| `listSkills(ctx)` / `getSkill(ctx, id)`                                                             | `SkillDto[]` / `SkillDto` with its progress                                |
| `listMarketItems(ctx)` / `getMarketItem(ctx, id)`                                                   | `MarketItemDto[]` (cheapest first) / `MarketItemDto`                       |
| `listCustomRewards(ctx)` / `getCustomReward(ctx, id)`                                               | `CustomRewardDto[]` with the claim count / `CustomRewardDto`               |
| `getStats(ctx)`                                                                                     | `StatsDto`: wallet, attributes with the next cost                          |
| `listTransactions(ctx, filters)`                                                                    | `TransactionPage`: history page and period totals                          |
| `getSettings(ctx)`                                                                                  | `SettingsDto`                                                              |

```ts
DashboardDto = {
  today: "2026-12-09",
  avatar: { name, primaryColor, secondaryColor, loginExp, baseGold },
  player:
    LevelInfo &
    {
      totalExp,
      expToday, // expToday = net EXP of the current game day
      rank: { tier, name, minLevel },
      nextRank: { tier, name, minLevel } | null,
      levelsToNextRank: number | null,
    },
  gold,
  statPoints, // Gold balance and unspent stat points
  login: {
    streak,
    lastLoginDay,
    claimedToday,
    nextStreak,
    reward: Reward,
    bonusPct, // preview of the next claim: "Bonus du jour · +40 EXP · +20 Or"
  },
  areas: Array<
    LevelInfo & {
      // non-archived, in display order
      id;
      name;
      purpose;
      barColor;
      icon;
      sortOrder;
      manualExp;
      totalExp;
      totalGold;
      expToday; // EXP of this area for the current game day
    }
  >,
  unreadNotifications,
};

AreaDto =
  LevelInfo &
  { id, name, purpose, barColor, icon, sortOrder, archived, manualExp, totalExp, totalGold };

HabitDto = {
  id,
  name,
  lifeAreaId,
  difficulty: "EASY" | "NORMAL" | "HARD" | "GOD_MODE",
  habitExp,
  habitGold,
  repeatable,
  color,
  archived,
  streak,
  lastDoneDay,
  doneCountToday, // executions today, undone ones not counted
  canExecute,
  canUndo, // button states (canExecute is false for a non-repeatable habit done today, and when archived)
  nextReward: Reward,
  nextBonusPct, // what the next execution gives
};

NotificationDto = { id, kind, title, body, exp, gold, read, readAt, createdAt, transactionId };
// kind: HABIT | LOGIN | ADJUSTMENT | REVERSED | LEVEL_UP | RANK_UP | STREAK_LOST
//       | TASK | QUEST | SKILL | PURCHASE | REWARD | STAT_UPGRADE
```

```ts
TaskDto = {
  id, title, notes, difficulty: "EASY" | "MEDIUM" | "HARD" | "FOCUS", taskExp,
  stage: "CAPTURE" | "PENDING" | "ADVANCING" | "COMPLETED",
  due: string | null,           // ISO 8601; a date-only input is stored at 00:00 UTC, show the first 10 characters
  completedAt: string | null,
  lifeAreaId, questId, skillId, customRewardId,   // each string | null; customRewardId pays nothing (informational)
  subTasks: Array<{ id, title, done, sortOrder }>, subTaskCount, subTasksDone,
  reward: Reward,               // what completing it gives (preview, today's task and settings)
  earned: Reward | null,        // what the completion transaction paid (= what a reopen takes back); null unless COMPLETED
  createdAt,
};

QuestDto = {
  id, title, description, deadline: string | null,
  stage: "CAPTURE" | "QUEUED" | "ADVANCING" | "COMPLETED",
  difficulty: "EASY" | "NORMAL" | "HARD" | "GOD_MODE", questExp, lifeAreaId, completedAt: string | null,
  taskCount, completedTaskCount, progress,   // progress = completedTaskCount / taskCount, 0 when no task; 0 <= progress <= 1
  reward: Reward,               // preview, today's quest and settings
  earned: Reward | null,        // what the completion transaction paid (= what a reopen takes back); null unless COMPLETED
  createdAt,
};
SkillDto = QuestDto with `skillExp` instead of `questExp` and `masteredAt` instead of `completedAt`;

MarketItemDto = {
  id, name, description, price, repeatable,
  purchased, claimedAt: string | null,     // bought at least once / latest purchase
  available,                               // false for a one-off item already bought (Gold apart)
  hasDiscountCode,                         // a code is stored
  discountCode: string | null,             // null UNTIL the item is bought; the purchase result is where it first appears
};

CustomRewardDto = { id, name, description, price, repeatable, icon, claimCount, available };

StatsDto = {
  wallet,                // unspent stat points (can be negative after a reversal)
  confirmUpgrade,        // setting confirmStatUpgrade (default true): ask before spending
  maxLevel,
  attributes: Array<{ id, name, description, color, level, maxLevel, sortOrder, nextCost: number | null, canUpgrade }>,
};

TransactionPage = {
  items: Array<{
    id, createdAt, gameDay, direction: "EARN" | "SPEND",
    source: "HABIT" | "TASK" | "QUEST" | "SKILL" | "LOGIN" | "REWARD" | "MARKET" | "ADJUSTMENT",
    sourceId, lifeAreaId, lifeAreaName, exp, gold, statPoints, label,
    reversalOfId,        // set on a reversal row
    reversed,            // a reversal row cancels this one
  }>,
  nextCursor: string | null,
  totals: { count, exp, goldIn, goldOut, statPoints },   // over ALL the rows of the filters, not just the page
};
// goldIn = Gold of the EARN rows (net of reversals), goldOut = Gold of the SPEND rows as a positive number.

SettingsDto = {
  theme: "dark" | "light" | "fantasy" | "cyberpunk", sceneMode: "auto" | "on" | "off",
  reducedMotion: "auto" | "on" | "off", confirmStatUpgrade: boolean,
  avatarCharacter: "lena" | "sana" | "idris" | "mael" | null,   // null = not chosen yet
  avatarStyle: "illustrated" | "chibi",         // default "illustrated" (ADR 0004 D1)
  ranks: Array<{ tier, name, minLevel }>,      // tiers 1 to 10
  engineOverrides: object,                      // what the player overrode ({} = defaults)
  engine: EngineConfig,                         // the configuration really used (defaults + overrides + ranks)
  clock: { timeZone, dayStartHour },            // read-only (TZ and DAY_START_HOUR)
};
```

The daily login belongs to no area, so the player's `expToday` is larger than the
sum of the areas'. Notification text (`title`, `body`) is French and written by the server.
Pagination: pass `nextCursor` back as `cursor`; `nextCursor === null` means the last page.

## Server actions

All in `actions/`. Each takes plain JSON and returns `Promise<ActionResult<...>>`.

### `actions/player.ts`

| Action                      | Input                                                                                                             | `data`                                                  | Events                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `claimDailyLoginAction()`   | -                                                                                                                 | `{ transactionId, reward, streak, bonusPct, snapshot }` | `EXP_GAINED`, `GOLD_GAINED`, `LEVEL_UP`, `RANK_UP`, `STREAK_UPDATED` (login) |
| `updateAvatarAction(input)` | any subset of `{ name (1-60), primaryColor "#rrggbb", secondaryColor, loginExp (0-100000), baseGold (0-100000) }` | `AvatarDto`                                             | -                                                                            |
| `recomputeTotalsAction()`   | -                                                                                                                 | `{ avatarChanged, areasChanged, habitsChanged }`        | -                                                                            |

### `actions/areas.ts`

| Action                                      | Input                                                                  | `data`                                                             | Events                                                                            |
| ------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `createAreaAction(input)`                   | `{ name (1-60), purpose? (<=500), barColor? "#rrggbb", icon? (<=32) }` | `AreaDto` (appended at the end)                                    | -                                                                                 |
| `updateAreaAction(id, input)`               | any non-empty subset of the create fields                              | `AreaDto`                                                          | -                                                                                 |
| `archiveAreaAction({ id, archived })`       |                                                                        | `AreaDto`                                                          | -                                                                                 |
| `deleteAreaAction(id)`                      | only an area with no ledger row, else `HAS_HISTORY`                    | `{ id }`                                                           | -                                                                                 |
| `reorderAreasAction(ids)`                   | ids in the new order (no duplicates); unlisted areas go after them     | `AreaDto[]` (archived included)                                    | -                                                                                 |
| `setAreaManualExpAction({ id, manualExp })` | new Manual EXP, integer 0-10,000,000                                   | `{ area, delta, transactionId \| null, reward, snapshot \| null }` | `EXP_GAINED` / `LEVEL_UP` for a positive delta; none for a negative or zero delta |

Manual EXP: the difference `manualExp - previous` becomes one `ADJUSTMENT` ledger row on the area (and
on the player), with one notification. Setting the same value writes nothing (`delta: 0`).

### `actions/habits.ts`

| Action                                 | Input                                                                                                                               | `data`                                                                   | Events                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `createHabitAction(input)`             | `{ name (1-60), lifeAreaId? \| null, difficulty? (NORMAL), habitExp? (50), habitGold? (5), repeatable? (false), color? "#rrggbb" }` | `HabitDto`                                                               | -                                                           |
| `updateHabitAction(id, input)`         | any non-empty subset of the create fields. Changes apply to future executions only                                                  | `HabitDto`                                                               | -                                                           |
| `archiveHabitAction({ id, archived })` |                                                                                                                                     | `HabitDto`                                                               | -                                                           |
| `deleteHabitAction(id)`                | only a habit that never ran, else `HAS_HISTORY`                                                                                     | `{ id }`                                                                 | -                                                           |
| `executeHabitAction(id)`               |                                                                                                                                     | `{ habit: HabitDto, transactionId, reward, streak, bonusPct, snapshot }` | gains, `LEVEL_UP`, `RANK_UP`, then `STREAK_UPDATED` (habit) |
| `undoHabitAction(id)`                  | undoes the latest execution of the current game day                                                                                 | `{ habit: HabitDto, transactionId (of the reversal), streak, snapshot }` | `REVERSED { transactionId }` (the id of the reversed row)   |

Execute: 1 stat point for the first execution of the game day only. Undo: a reversal row with the exact
opposite amounts is written, the execution is removed from the habit's log and the streak is
recomputed from the remaining logs. Levels and ranks may go down silently.

### `actions/notifications.ts`

| Action                             | Input                                                  | `data`                               |
| ---------------------------------- | ------------------------------------------------------ | ------------------------------------ |
| `listNotificationsAction(input?)`  | `{ limit? (1-100, default 20), cursor?, unreadOnly? }` | `{ items, nextCursor, unreadCount }` |
| `markNotificationReadAction(id)`   |                                                        | `{ unreadCount }`                    |
| `markAllNotificationsReadAction()` |                                                        | `{ marked, unreadCount: 0 }`         |

`listNotificationsAction` does not revalidate pages (it is a read for "load more").

### `actions/tasks.ts`

All return a `TaskDto` (checklist included) unless stated. Changing a stage is the only way to pay or reverse a reward.

| Action                                   | Input                                                                                                                                                                                   | `data`                                                              | Events                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `createTaskAction(input)`                | `{ title (1-200), notes? (<=5000), difficulty? (MEDIUM), taskExp? (100), stage? (CAPTURE; not COMPLETED), due?, lifeAreaId?, questId?, skillId?, customRewardId?, subTasks? (titles) }` | `TaskDto`                                                           | -                                                                  |
| `updateTaskAction(id, input)`            | any non-empty subset of the create fields except `stage` and `subTasks`. Links are `null` to remove                                                                                     | `TaskDto`                                                           | -                                                                  |
| `deleteTaskAction(id)`                   | always allowed; the checklist goes with it, what a completed task paid stays in the ledger                                                                                              | `{ id }`                                                            | -                                                                  |
| `setTaskStageAction({ id, stage })`      | any stage. To `COMPLETED`: reward (once). From `COMPLETED` to another stage: reversal                                                                                                   | `{ task, transactionId \| null, reward \| null, snapshot \| null }` | gains, `LEVEL_UP`, `RANK_UP` on completion; `REVERSED` on a reopen |
| `completeTaskAction(id)`                 | same as `setTaskStageAction` with `COMPLETED`                                                                                                                                           | same                                                                | same                                                               |
| `reopenTaskAction({ id, stage? })`       | `stage` default `ADVANCING` (`CAPTURE`, `PENDING`, `ADVANCING`); `NOT_COMPLETED` if the task is not completed                                                                           | same (`transactionId` = the reversal row)                           | `REVERSED { transactionId }`                                       |
| `createSubTaskAction({ taskId, title })` | appended at the end                                                                                                                                                                     | `TaskDto`                                                           | -                                                                  |
| `updateSubTaskAction(id, { title })`     |                                                                                                                                                                                         | `TaskDto`                                                           | -                                                                  |
| `toggleSubTaskAction({ id, done? })`     | flips the item, or sets `done` when given                                                                                                                                               | `TaskDto`                                                           | -                                                                  |
| `deleteSubTaskAction(id)`                |                                                                                                                                                                                         | `TaskDto`                                                           | -                                                                  |
| `reorderSubTasksAction({ taskId, ids })` | ids first in this order, unlisted items after them; an id of another task is `NOT_FOUND`                                                                                                | `TaskDto`                                                           | -                                                                  |

Rewards (spec §5): Easy 50 %, Medium 100 %, Hard 150 %, Focus 200 % of `taskExp`; Gold = 10 % of the base EXP times the multiplier;
stat points 1, 1, 2, 3. The reversal copies the amounts and the Life Area of the **original** row, so editing the task after
completing it changes nothing. Completing again after a reopen pays again (a new row).

### `actions/quests.ts` and `actions/skills.ts`

Same shape. A quest has `questExp` (500), a skill `skillExp` (1000); stages `CAPTURE`, `QUEUED`, `ADVANCING`, `COMPLETED`
(a task has `PENDING` instead of `QUEUED`). Completing pays whatever the progress. Deleting keeps the linked tasks (unlinked)
and the ledger.

| Action                                                          | Input                                                                                                                              | `data`                                                                        |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `createQuestAction(input)` / `createSkillAction(input)`         | `{ title (1-200), description? (<=5000), deadline?, difficulty? (NORMAL), questExp? \| skillExp?, stage? (CAPTURE), lifeAreaId? }` | `QuestDto` / `SkillDto`                                                       |
| `updateQuestAction(id, input)` / `updateSkillAction(id, input)` | any non-empty subset of the create fields except `stage`                                                                           | `QuestDto` / `SkillDto`                                                       |
| `deleteQuestAction(id)` / `deleteSkillAction(id)`               |                                                                                                                                    | `{ id }`                                                                      |
| `setQuestStageAction({ id, stage })` / `setSkillStageAction`    | as for tasks                                                                                                                       | `{ quest \| skill, transactionId \| null, reward \| null, snapshot \| null }` |
| `completeQuestAction(id)` / `masterSkillAction(id)`             | same as the stage change to `COMPLETED`                                                                                            | same                                                                          |
| `reopenQuestAction({ id, stage? })` / `reopenSkillAction`       | `stage` default `ADVANCING` (`CAPTURE`, `QUEUED`, `ADVANCING`)                                                                     | same                                                                          |

### `actions/market.ts`

| Action                              | Input                                                                                                                       | `data`                                                         | Events                                            |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------- |
| `createMarketItemAction(input)`     | `{ name (1-60), description? (<=500), price (0-1,000,000), discountCode? (<=200, "" or null = none), repeatable? (false) }` | `MarketItemDto` (no code)                                      | -                                                 |
| `updateMarketItemAction(id, input)` | any non-empty subset. `discountCode` is **write-only**: the form shows `hasDiscountCode`, never the code                    | `MarketItemDto` (no code before the purchase)                  | -                                                 |
| `deleteMarketItemAction(id)`        | always allowed; purchases stay in the ledger                                                                                | `{ id }`                                                       | -                                                 |
| `buyMarketItemAction(id)`           | `ALREADY_CLAIMED` (one-off item already bought) is checked before `INSUFFICIENT_GOLD`                                       | `{ item (with discountCode), transactionId, price, snapshot }` | `GOLD_SPENT`, `ITEM_PURCHASED { kind: "market" }` |

The discount code is only ever in the `item` of the purchase result and in the reads that follow the purchase. It is never in a
notification or in a ledger label. A refused purchase writes nothing (no row, no notification, Gold unchanged).

### `actions/rewards.ts`

| Action                                | Input                                                                                          | `data`                                       | Events                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------- |
| `createCustomRewardAction(input)`     | `{ name (1-60), description? (<=500), price (0-1,000,000), repeatable? (true), icon? (<=32) }` | `CustomRewardDto`                            | -                                                 |
| `updateCustomRewardAction(id, input)` | any non-empty subset                                                                           | `CustomRewardDto`                            | -                                                 |
| `deleteCustomRewardAction(id)`        | linked tasks are unlinked; past claims stay in the ledger                                      | `{ id }`                                     | -                                                 |
| `claimCustomRewardAction(id)`         | `INSUFFICIENT_GOLD`; `ALREADY_CLAIMED` only for a non-repeatable reward                        | `{ reward, transactionId, price, snapshot }` | `GOLD_SPENT`, `ITEM_PURCHASED { kind: "reward" }` |

### `actions/stats.ts`

| Action                                 | Input                                                                                | `data`                                                     | Events                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------- |
| `createStatAttributeAction(input)`     | `{ name (1-60), description? (<=200), color? "#rrggbb" }`                            | `StatAttributeDto` (level 0, last in order)                | -                                               |
| `updateStatAttributeAction(id, input)` | any non-empty subset (the level cannot be edited)                                    | `StatAttributeDto`                                         | -                                               |
| `deleteStatAttributeAction(id)`        | only an attribute never upgraded, else `HAS_HISTORY`                                 | `{ id }`                                                   | -                                               |
| `upgradeStatAction(id)`                | one level for `1 + floor(level / 5)` points. `INSUFFICIENT_STAT_POINTS`, `MAX_LEVEL` | `{ attribute, statTransactionId, from, to, cost, wallet }` | `STAT_UPGRADED { attributeId, from, to, cost }` |

An upgrade writes a `StatTransaction` and a notification (kind `STAT_UPGRADE`), not a `Transaction`: it is not in the history.
The wallet is `Avatar.statPoints`; `recomputeTotals` rebuilds it as earned points minus the cost of the upgrades.

### `actions/transactions.ts`

`listTransactionsAction(input?)` returns a `TransactionPage` and does not revalidate (a read, for filters and "load more").
Input, all optional: `{ limit? (1-100, default 30), cursor?, source?, sourceId? (the habit, task... behind the rows), lifeAreaId?, direction? ("EARN" | "SPEND"), from?, to? }`
where `from` and `to` are game days (`YYYY-MM-DD`, both included). Newest first. `totals` are computed by one grouped query over every row
that matches the filters, so they stay the same from page to page.

### `actions/settings.ts`

| Action                        | Input                                                                                                                              | `data`        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `updateSettingsAction(input)` | any non-empty subset of `{ theme, sceneMode, reducedMotion, confirmStatUpgrade, avatarCharacter, avatarStyle, engineOverrides }` | `SettingsDto` |
| `updateRanksAction(ranks)`    | all 10 `{ tier (1-10), name (1-40), minLevel }`, in any order. Tier 1 must start at level 1, the thresholds must strictly increase | `SettingsDto` |
| `resetRanksAction()`          | puts the default names and thresholds back                                                                                         | `SettingsDto` |

A bad rank list is refused as a whole (`VALIDATION`), with one message per offending row: `fieldErrors["ranks.4.minLevel"] = ["Doit être supérieur à 10."]`
(`ranks.1.minLevel` for tier 1, `ranks` for a list that is not tiers 1 to 10).

`engineOverrides` is the **complete** set of overrides (it replaces the previous set; `null` or `{}` goes back to the defaults). It is
merged key by key over `DEFAULT_CONFIG` (`mergeEngineConfig`) and read by every service through `loadEngineConfig`. Allowed keys
(unknown keys are refused): `playerCurve` / `areaCurve` (`base` 1-1000, `exponent` 1-3), `actionDifficultyPct`, `taskDifficultyPct`
(0-1000, integer percentages), `goldPerExpPct` (0-1000), `habitStreak` / `loginStreak` (`stepPct` 0-100, `maxSteps` 0-100),
`statPoints` (`habitFirstOfDay`, `task`, `quest`, `skill`; 0-1000), `statUpgrade` (`baseCost` 1-1000, `levelsPerStep` 1-100, `maxLevel` 1-100),
`defaults` (`habitExp`, `habitGold`, `taskExp`, `questExp`, `skillExp`; 0-100,000). Overrides apply to future actions and to the
level read from the stored totals (a new curve changes displayed levels); they never rewrite a ledger row. A stored value that does
not validate is ignored (the defaults apply). The same goes for a broken `Rank` table.

Setting keys: `theme`, `sceneMode`, `reducedMotion`, `confirmStatUpgrade` (seeded, default `true`), `engineOverrides`, `lastRolloverDay`
(internal), `avatar.character` (`lena` | `sana` | `idris` | `mael`, ADR 0003 D5) and `avatar.style` (`"illustrated"` | `"chibi"`,
ADR 0004 D1: a missing key or an unknown value reads as `"illustrated"`, no seed row, no migration). `TZ` and `DAY_START_HOUR` stay environment variables; `SettingsDto.clock` only reports them.

## The ledger

`services/ledger.ts` is the only place that writes game totals:

- `recordEarn(ctx, tx, entry)`: one `Transaction` row, one notification (plus one per `LEVEL_UP` and
  `RANK_UP`), the cached totals of `Avatar` and `LifeArea`. Call it inside `inTransaction(ctx, ...)`.
- `recordSpend(ctx, tx, entry)`: one `SPEND` row with negative Gold (source `MARKET` or `REWARD`), one notification
  and the cached Gold balance. The balance is lowered by a conditional update (`gold >= price`), so it never goes below
  zero, and `INSUFFICIENT_GOLD` rolls everything back. Callers run `checkPurchase` first (`ALREADY_CLAIMED` wins).
- `reverseTransaction(ctx, tx, id, title)`: one reversal row (`reversalOfId`) with opposite amounts,
  opposite cached totals, one `REVERSED` notification, no level events. A reversal keeps the
  direction of the original, so a reversed earn also lowers the area's Gold.
- `recomputeTotals(ctx)`: rebuilds every cache from the ledger (player and area totals, stat point
  wallet = earned points - `StatTransaction.cost`, login streak, habit streaks). Idempotent.

## Daily rollover

`jobs/rollover-scheduler.ts`, started by `instrumentation.ts` (Node.js runtime only): a catch-up run
at startup, then a timer to the next game-day boundary (+5 s), re-armed after every run. A failed run
is logged and retried after 5 minutes. `services/rollover.ts` (`runRollover(ctx)`) resets the cached
streaks whose last day is before yesterday, writes one `STREAK_LOST` notification per streak that was
above 0 (archived habits are reset silently), then stores `lastRolloverDay`. Running it twice for the
same game day does nothing. Correctness never depends on it: every read applies the "today or
yesterday" rule.

Environment: `TZ` (IANA name, default `UTC`) and `DAY_START_HOUR` (0-23, default `0`). Invalid values
fall back to the default with a warning in the log.

## Tests

`npm test -w @gamified-life/web`. Service tests run on a temporary SQLite database migrated with the
real migrations (`test-db.ts`); `services/testing.ts` has the helpers (`ctxAt(db, isoInstant)` moves the clock).
