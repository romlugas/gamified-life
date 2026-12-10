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

| Code                    | When                                                                              |
| ----------------------- | --------------------------------------------------------------------------------- |
| `VALIDATION`            | Invalid payload (`fieldErrors` says which fields) or unknown Life Area in a habit |
| `NOT_FOUND`             | Unknown id                                                                        |
| `NOT_SET_UP`            | The seed has not run (no avatar)                                                  |
| `ALREADY_DONE_TODAY`    | Non-repeatable habit already done this game day                                   |
| `ARCHIVED`              | Executing an archived habit                                                       |
| `ALREADY_CLAIMED_TODAY` | Daily login already claimed this game day                                         |
| `UNDO_WINDOW_CLOSED`    | Undo of an execution from a previous game day                                     |
| `NOTHING_TO_UNDO`       | Undo of a habit that has no execution                                             |
| `ALREADY_REVERSED`      | Reversing a ledger row twice (internal)                                           |
| `HAS_HISTORY`           | Deleting an area or habit that has ledger rows: archive it instead                |
| `INTERNAL`              | Anything unexpected (logged on the server, no detail returned)                    |

The engine's other codes (`ALREADY_COMPLETED`, `INSUFFICIENT_GOLD`, ...) are used by Services 2/2.

### Conventions

- Amounts are integers. A `Reward` is `{ exp, gold, statPoints }`. Gold is displayed as "Or".
- Days are `YYYY-MM-DD` game days (`TZ` and `DAY_START_HOUR`). Instants in notifications are ISO 8601 strings (UTC).
- `level` objects (`LevelInfo`) are `{ level, expIntoLevel, expForNext, progress }` with `0 <= progress < 1`.
- `snapshot` = `{ player: { totalExp, gold, statPoints, level }, area: { id, totalExp, level } | null }`, the totals after the action.
- Streaks are always the "today or yesterday" value (0 when broken), never the raw cache.

## Reads (services)

| Function                                                      | Returns                                                 |
| ------------------------------------------------------------- | ------------------------------------------------------- |
| `getDashboard(ctx)`                                           | `DashboardDto` (below)                                  |
| `listAreas(ctx, { includeArchived? })`                        | `AreaDto[]` in display order                            |
| `listHabits(ctx, { includeArchived? })` / `getHabit(ctx, id)` | `HabitDto[]` / `HabitDto` with today's state            |
| `listNotifications(ctx, { limit?, cursor?, unreadOnly? })`    | `{ items: NotificationDto[], nextCursor, unreadCount }` |
| `countUnread(ctx)`                                            | number                                                  |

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
// kind: HABIT | LOGIN | ADJUSTMENT | REVERSED | LEVEL_UP | RANK_UP | STREAK_LOST (more come with Services 2/2)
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

## The ledger (for the next services)

`services/ledger.ts` is the only place that writes game totals:

- `recordEarn(ctx, tx, entry)`: one `Transaction` row, one notification (plus one per `LEVEL_UP` and
  `RANK_UP`), the cached totals of `Avatar` and `LifeArea`. Call it inside `inTransaction(ctx, ...)`.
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
