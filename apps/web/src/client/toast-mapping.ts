import type { DomainEvent } from "@gamified-life/engine";
import { formatNumber } from "@/lib/format";
import { t, tryT } from "@/i18n/fr";

/** Data for one toast. Pure and serialisable: the Toaster component decides how it looks. */
export type ToastTone = "success" | "warning" | "danger" | "info";
export type ToastIcon =
  | "sparkles"
  | "chevrons-up"
  | "shield"
  | "flame"
  | "triangle-alert"
  | "coins"
  | "diamond"
  | "undo-2"
  | "circle-alert";

export interface ToastSpec {
  tone: ToastTone;
  icon: ToastIcon;
  title: string;
  detail?: string;
  /** Big "celebration" toast (level-up, rank-up): longer, with a glow. */
  large?: boolean;
  /** Milliseconds before auto-dismiss. */
  durationMs: number;
  action?: { label: string; onSelect: () => void };
}

/** Names the toasts may need. Everything is optional: the mapper has a fallback for each. */
export interface ToastContext {
  areaNames?: Readonly<Record<string, string>>;
  habitNames?: Readonly<Record<string, string>>;
  itemNames?: Readonly<Record<string, string>>;
  attributeNames?: Readonly<Record<string, string>>;
  /** Shown as an "Annuler" link on the gains toast while the undo is possible. */
  onUndo?: () => void;
}

const NORMAL_MS = 4000;
const CELEBRATE_MS = 8000;

function plural(n: number, one: string, other: string, params: Record<string, number | string>) {
  // French: 0 and 1 are singular.
  return t((Math.abs(n) < 2 ? one : other) as Parameters<typeof t>[0], params);
}

/**
 * Maps engine events (spec section 8, design-system section 5.6) to toasts. Order of the result:
 * gains, level/rank changes, streaks, then purchases and upgrades. Gains are merged into one line.
 */
export function eventsToToasts(
  events: readonly DomainEvent[],
  context: ToastContext = {},
): ToastSpec[] {
  const toasts: ToastSpec[] = [];

  // One merged line: EXP + Gold + stat points (+ the area name).
  let exp = 0;
  let gold = 0;
  let statPoints = 0;
  let areaId: string | undefined;
  let hasGain = false;
  // Purchases: GOLD_SPENT is the money side of ITEM_PURCHASED, shown on one line.
  let spent = 0;
  let hasSpent = false;

  const later: ToastSpec[] = [];
  const purchases: Extract<DomainEvent, { type: "ITEM_PURCHASED" }>[] = [];
  const levelRank: ToastSpec[] = [];
  const streaks: ToastSpec[] = [];

  for (const event of events) {
    switch (event.type) {
      case "EXP_GAINED":
        exp += event.amount;
        areaId ??= event.areaId;
        hasGain = true;
        break;
      case "GOLD_GAINED":
        gold += event.amount;
        hasGain = true;
        break;
      case "STAT_POINTS_GAINED":
        statPoints += event.amount;
        hasGain = true;
        break;
      case "GOLD_SPENT":
        spent += event.amount;
        hasSpent = true;
        break;
      case "ITEM_PURCHASED":
        purchases.push(event);
        break;
      case "LEVEL_UP": {
        if (event.scope === "player") {
          levelRank.push({
            tone: "success",
            icon: "chevrons-up",
            title: t("toast.levelUp.player", { level: event.to }),
            large: true,
            durationMs: CELEBRATE_MS,
          });
        } else {
          const area =
            (event.areaId ? context.areaNames?.[event.areaId] : undefined) ??
            t("toast.levelUp.areaFallback");
          levelRank.push({
            tone: "success",
            icon: "chevrons-up",
            title: t("toast.levelUp.area", { area, level: event.to }),
            large: true,
            durationMs: CELEBRATE_MS,
          });
        }
        break;
      }
      case "RANK_UP":
        levelRank.push({
          tone: "success",
          icon: "shield",
          title: t("toast.rankUp", { name: event.name }),
          large: true,
          durationMs: CELEBRATE_MS,
        });
        break;
      case "STREAK_UPDATED": {
        const habit = event.habitId ? context.habitNames?.[event.habitId] : undefined;
        streaks.push({
          tone: "info",
          icon: "flame",
          title:
            event.kind === "habit" && habit
              ? plural(event.streak, "toast.streak.habit.one", "toast.streak.habit.other", { n: event.streak, habit })
              : plural(event.streak, "toast.streak.login.one", "toast.streak.login.other", { n: event.streak }),
          detail: event.bonusPct > 0 ? t("toast.streak.bonus", { pct: event.bonusPct }) : undefined,
          durationMs: NORMAL_MS,
        });
        break;
      }
      case "STREAK_LOST": {
        const habit = event.habitId ? context.habitNames?.[event.habitId] : undefined;
        streaks.push({
          tone: "warning",
          icon: "triangle-alert",
          title:
            event.kind === "habit"
              ? plural(event.previous, "toast.streakLost.habit.one", "toast.streakLost.habit.other", {
                  habit: habit ?? t("toast.streakLost.habitFallback"),
                  n: event.previous,
                })
              : plural(event.previous, "toast.streakLost.login.one", "toast.streakLost.login.other", { n: event.previous }),
          durationMs: NORMAL_MS,
        });
        break;
      }
      case "STAT_UPGRADED": {
        const attribute =
          context.attributeNames?.[event.attributeId] ?? t("toast.statUpgradedFallback");
        later.push({
          tone: "success",
          icon: "diamond",
          title: t("toast.statUpgraded", { attribute, level: event.to }),
          detail: plural(event.cost, "toast.statUpgradedCost.one", "toast.statUpgradedCost.other", {
            cost: formatNumber(event.cost),
          }),
          durationMs: NORMAL_MS,
        });
        break;
      }
      case "REVERSED":
        later.push({
          tone: "info",
          icon: "undo-2",
          title: t("toast.reversed"),
          durationMs: NORMAL_MS,
        });
        break;
      default: {
        const unreachable: never = event;
        void unreachable;
      }
    }
  }

  if (hasGain) {
    const parts: string[] = [];
    if (exp > 0) parts.push(t("toast.gain.exp", { amount: formatNumber(exp) }));
    if (gold > 0) parts.push(t("toast.gain.gold", { amount: formatNumber(gold) }));
    if (statPoints > 0) {
      parts.push(
        plural(statPoints, "toast.gain.statPoints.one", "toast.gain.statPoints.other", {
          amount: formatNumber(statPoints),
        }),
      );
    }
    if (parts.length > 0) {
      toasts.push({
        tone: "success",
        icon: "sparkles",
        title: parts.join(" · "),
        detail: areaId ? context.areaNames?.[areaId] : undefined,
        durationMs: NORMAL_MS,
        action: context.onUndo ? { label: t("toast.undo"), onSelect: context.onUndo } : undefined,
      });
    }
  }
  toasts.push(...levelRank, ...streaks);

  if (purchases.length > 0) {
    // A purchase carries its own price; GOLD_SPENT is the same money, so it is not shown twice.
    for (const purchase of purchases) {
      const item = context.itemNames?.[purchase.itemId] ?? t("toast.purchasedFallback");
      toasts.push({
        tone: "success",
        icon: "coins",
        title: t("toast.purchased", { item }),
        detail: t("toast.goldSpent", { amount: formatNumber(purchase.price) }),
        durationMs: NORMAL_MS,
      });
    }
  } else if (hasSpent && spent > 0) {
    toasts.push({
      tone: "info",
      icon: "coins",
      title: t("toast.goldSpent", { amount: formatNumber(spent) }),
      durationMs: NORMAL_MS,
    });
  }
  toasts.push(...later);
  return toasts;
}

/** Error toast for a failed action (`danger`, announced with role="alert"). */
export function errorToToast(error: { code: string; message: string }): ToastSpec {
  // The server message is always a French sentence; fall back to the dictionary if it is empty.
  const title = error.message || tryT(`error.${error.code}`) || t("error.generic");
  return { tone: "danger", icon: "circle-alert", title, durationMs: 6000 };
}
