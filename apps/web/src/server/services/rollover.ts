import { yesterday, type DomainEvent } from "@gamified-life/engine";
import { AVATAR_ID } from "../seed";
import { inTransaction, today, type ServiceContext } from "./context";
import { getSetting, LAST_ROLLOVER_KEY, setSetting } from "./settings";

export interface RolloverResult {
  /** The game day the rollover was run for. */
  day: string;
  /** False when `lastRolloverDay` was already `day`: nothing was done. */
  ran: boolean;
  events: DomainEvent[];
}

/**
 * The daily rollover (spec §6, ADR 0001 D6). Persists what the "today or yesterday" rule already
 * shows: every cached streak (login and habits) whose last day is before yesterday goes back to 0,
 * with one `STREAK_LOST` notification for each streak that was above 0, then `lastRolloverDay` is
 * recorded. One run covers any downtime. Running it again for the same game day changes nothing.
 * Archived habits are reset silently (no notification: the player put them away).
 */
export async function runRollover(ctx: ServiceContext): Promise<RolloverResult> {
  const day = today(ctx);
  const limit = yesterday(day);
  return inTransaction(ctx, async (tx) => {
    if ((await getSetting(tx, LAST_ROLLOVER_KEY)) === day) return { day, ran: false, events: [] };

    const events: DomainEvent[] = [];
    const lost = async (title: string, body: string) => {
      await tx.notification.create({ data: { kind: "STREAK_LOST", title, body } });
    };

    const avatar = await tx.avatar.findUnique({ where: { id: AVATAR_ID } });
    if (
      avatar &&
      avatar.loginStreak > 0 &&
      (avatar.lastLoginDay === null || avatar.lastLoginDay < limit)
    ) {
      await tx.avatar.update({ where: { id: AVATAR_ID }, data: { loginStreak: 0 } });
      events.push({ type: "STREAK_LOST", kind: "login", previous: avatar.loginStreak });
      await lost(
        "Série de connexion perdue",
        `Ta série de ${avatar.loginStreak} jour(s) de connexion est terminée.`,
      );
    }

    const habits = await tx.habit.findMany({ where: { streak: { gt: 0 } } });
    for (const habit of habits) {
      if (habit.lastDoneDay !== null && habit.lastDoneDay >= limit) continue;
      await tx.habit.update({ where: { id: habit.id }, data: { streak: 0 } });
      if (habit.archived) continue;
      events.push({
        type: "STREAK_LOST",
        kind: "habit",
        habitId: habit.id,
        previous: habit.streak,
      });
      await lost(
        "Série perdue",
        `${habit.name} : ta série de ${habit.streak} jour(s) est terminée.`,
      );
    }

    await setSetting(tx, LAST_ROLLOVER_KEY, day);
    return { day, ran: true, events };
  });
}
