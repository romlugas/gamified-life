import type { DomainEvent } from "@gamified-life/engine";
import { describe, expect, it, vi } from "vitest";
import { eventBus } from "./event-bus";
import { runAction } from "./run-action";
import { errorToToast, eventsToToasts } from "./toast-mapping";
import { toastStore, visibleToasts } from "./toast-store";

const context = {
  areaNames: { a1: "Santé" },
  habitNames: { h1: "Méditer" },
  itemNames: { i1: "Soirée cinéma" },
  attributeNames: { s1: "Force" },
};

/** One sample per engine event type (spec section 8). A new type must be added here. */
const SAMPLES: Record<DomainEvent["type"], DomainEvent[]> = {
  EXP_GAINED: [{ type: "EXP_GAINED", amount: 1250, areaId: "a1" }],
  GOLD_GAINED: [{ type: "GOLD_GAINED", amount: 5 }],
  GOLD_SPENT: [{ type: "GOLD_SPENT", amount: 300 }],
  STAT_POINTS_GAINED: [{ type: "STAT_POINTS_GAINED", amount: 2 }],
  LEVEL_UP: [{ type: "LEVEL_UP", scope: "player", from: 24, to: 25 }],
  RANK_UP: [{ type: "RANK_UP", from: 4, to: 5, name: "Vétéran" }],
  STREAK_UPDATED: [{ type: "STREAK_UPDATED", kind: "habit", habitId: "h1", streak: 5, bonusPct: 20 }],
  STREAK_LOST: [{ type: "STREAK_LOST", kind: "habit", habitId: "h1", previous: 12 }],
  ITEM_PURCHASED: [{ type: "ITEM_PURCHASED", kind: "market", itemId: "i1", price: 300 }],
  STAT_UPGRADED: [{ type: "STAT_UPGRADED", attributeId: "s1", from: 7, to: 8, cost: 2 }],
  REVERSED: [{ type: "REVERSED", transactionId: "t1" }],
};

describe("eventsToToasts", () => {
  it("produces at least one toast for every event type", () => {
    for (const [type, events] of Object.entries(SAMPLES)) {
      expect(eventsToToasts(events, context).length, type).toBeGreaterThan(0);
    }
  });

  it("formats gains in fr-FR with the area name", () => {
    const [toast] = eventsToToasts(SAMPLES.EXP_GAINED, context);
    expect(toast.title).toBe("+1 250 EXP");
    expect(toast.detail).toBe("Santé");
  });

  it("merges EXP, Gold and stat points into one line, with an undo link", () => {
    const onUndo = vi.fn();
    const toasts = eventsToToasts(
      [
        { type: "EXP_GAINED", amount: 50, areaId: "a1" },
        { type: "GOLD_GAINED", amount: 5 },
        { type: "STAT_POINTS_GAINED", amount: 1 },
      ],
      { ...context, onUndo },
    );
    expect(toasts).toHaveLength(1);
    expect(toasts[0].title).toBe("+50 EXP · +5 Or · +1 point de stat");
    toasts[0].action?.onSelect();
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it("makes level-ups and rank-ups large and long", () => {
    const [level] = eventsToToasts(SAMPLES.LEVEL_UP);
    expect(level.title).toBe("Niveau 25 !");
    expect(level.large).toBe(true);
    expect(level.durationMs).toBe(8000);
    const [area] = eventsToToasts([{ type: "LEVEL_UP", scope: "area", areaId: "a1", from: 5, to: 6 }], context);
    expect(area.title).toBe("Santé passe au niveau 6");
    const [rank] = eventsToToasts(SAMPLES.RANK_UP);
    expect(rank.title).toBe("Nouveau rang : Vétéran");
  });

  it("orders gains, then level and rank, then streaks", () => {
    const toasts = eventsToToasts(
      [
        ...SAMPLES.STREAK_UPDATED,
        ...SAMPLES.LEVEL_UP,
        ...SAMPLES.RANK_UP,
        ...SAMPLES.EXP_GAINED,
      ],
      context,
    );
    expect(toasts.map((toast) => toast.icon)).toEqual(["sparkles", "chevrons-up", "shield", "flame"]);
  });

  it("describes streaks and lost streaks", () => {
    const [updated] = eventsToToasts(SAMPLES.STREAK_UPDATED, context);
    expect(updated.title).toBe("Série de 5 jours : Méditer");
    expect(updated.detail).toBe("bonus +20 %");
    const [lost] = eventsToToasts(SAMPLES.STREAK_LOST, context);
    expect(lost.tone).toBe("warning");
    expect(lost.title).toBe("Série perdue : Méditer (12 jours)");
  });

  it("uses the singular for a streak of 1 day", () => {
    const [login] = eventsToToasts([{ type: "STREAK_UPDATED", kind: "login", streak: 1, bonusPct: 0 }], context);
    expect(login.title).toBe("Série de 1 jour");
    const [habit] = eventsToToasts([{ type: "STREAK_UPDATED", kind: "habit", habitId: "h1", streak: 1, bonusPct: 0 }], context);
    expect(habit.title).toBe("Série de 1 jour : Méditer");
    const [lost] = eventsToToasts([{ type: "STREAK_LOST", kind: "login", previous: 1 }], context);
    expect(lost.title).toBe("Série de connexion perdue (1 jour)");
  });

  it("shows a purchase once, with the price, even when GOLD_SPENT comes with it", () => {
    const toasts = eventsToToasts([...SAMPLES.ITEM_PURCHASED, ...SAMPLES.GOLD_SPENT], context);
    expect(toasts).toHaveLength(1);
    expect(toasts[0].title).toBe("Acheté : Soirée cinéma");
    expect(toasts[0].detail).toBe("−300 Or");
  });

  it("describes a stat upgrade and a reversal", () => {
    const [upgrade] = eventsToToasts(SAMPLES.STAT_UPGRADED, context);
    expect(upgrade.title).toBe("Force niveau 8");
    expect(upgrade.detail).toBe("−2 points");
    expect(eventsToToasts(SAMPLES.REVERSED)[0].title).toBe("Action annulée");
  });

  it("returns nothing for no events", () => {
    expect(eventsToToasts([])).toEqual([]);
  });
});

describe("errorToToast", () => {
  it("shows the server message in a danger toast", () => {
    const toast = errorToToast({ code: "INSUFFICIENT_GOLD", message: "Pas assez d'Or." });
    expect(toast.tone).toBe("danger");
    expect(toast.title).toBe("Pas assez d'Or.");
  });

  it("falls back to the dictionary, then to the generic message", () => {
    expect(errorToToast({ code: "MAX_LEVEL", message: "" }).title).toBe("Niveau maximum atteint.");
    expect(errorToToast({ code: "WHATEVER", message: "" }).title).toBe("Une erreur est survenue. Réessayez.");
  });
});

describe("runAction", () => {
  it("publishes events on the bus and shows toasts on success", async () => {
    toastStore.clear();
    const listener = vi.fn();
    const off = eventBus.subscribe(listener);
    await runAction(async () => ({ ok: true as const, data: null, events: SAMPLES.LEVEL_UP }), undefined);
    off();
    expect(listener).toHaveBeenCalledWith(SAMPLES.LEVEL_UP);
    expect(toastStore.getSnapshot().map((toast) => toast.title)).toEqual(["Niveau 25 !"]);
  });

  it("shows the error toast and publishes nothing on failure or a thrown error", async () => {
    toastStore.clear();
    const listener = vi.fn();
    const off = eventBus.subscribe(listener);
    await runAction(async () => ({ ok: false as const, error: { code: "MAX_LEVEL" as const, message: "Niveau maximum atteint." } }), undefined);
    await runAction(async () => { throw new Error("boom"); }, undefined);
    off();
    expect(listener).not.toHaveBeenCalled();
    expect(toastStore.getSnapshot().map((toast) => toast.tone)).toEqual(["danger", "danger"]);
  });

  it("lets a framework redirect through", async () => {
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/login" });
    await expect(runAction(async () => { throw redirect; }, undefined)).rejects.toBe(redirect);
  });
});

describe("toast stack", () => {
  it("shows at most 3 toasts and counts the older ones", () => {
    toastStore.clear();
    for (let i = 0; i < 5; i += 1) toastStore.push({ tone: "info", icon: "sparkles", title: `T${i}`, durationMs: 1 });
    const { shown, hidden } = visibleToasts(toastStore.getSnapshot());
    expect(shown.map((toast) => toast.title)).toEqual(["T2", "T3", "T4"]);
    expect(hidden).toBe(2);
    toastStore.clear();
  });
});
