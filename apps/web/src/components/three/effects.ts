import type { DomainEvent } from "@gamified-life/engine";

/** What the scene (3D or 2D) plays for a batch of engine events (docs/design/3d-direction.md section 5). */
export type SceneEffect =
  | { kind: "player-level-up" }
  | { kind: "area-level-up"; areaId: string }
  | { kind: "rank-up"; toTier: number }
  | { kind: "exp"; areaId: string | null; amount: number }
  | { kind: "gold"; areaId: string | null; amount: number; coins: number }
  | { kind: "streak-flare"; streak: number }
  | { kind: "streak-lost" };

/** `n = clamp(round(amount / 5), 3, 20)` coins per gold gain. */
export function coinCount(amount: number): number {
  return Math.min(Math.max(Math.round(amount / 5), 3), 20);
}

/**
 * Pure mapping from engine events to scene effects, in the order of the design queue:
 * gains, then levels, then streaks. Merges duplicates: one player level-up burst and one rank-up per
 * batch, one gold effect, one EXP effect per area. Habit streaks are not shown in the scene.
 */
export function planEffects(events: readonly DomainEvent[], areaOfGold: string | null = null): SceneEffect[] {
  const exp = new Map<string | null, number>();
  let gold = 0;
  let playerLevelUp = false;
  const areaLevelUps = new Set<string>();
  let rankTier: number | null = null;
  let flare: number | null = null;
  let lost = false;

  for (const e of events) {
    switch (e.type) {
      case "EXP_GAINED":
        exp.set(e.areaId ?? null, (exp.get(e.areaId ?? null) ?? 0) + e.amount);
        break;
      case "GOLD_GAINED":
        gold += e.amount;
        break;
      case "LEVEL_UP":
        if (e.scope === "player") playerLevelUp = true;
        else if (e.areaId) areaLevelUps.add(e.areaId);
        break;
      case "RANK_UP":
        rankTier = e.to;
        break;
      case "STREAK_UPDATED":
        if (e.kind === "login") flare = e.streak;
        break;
      case "STREAK_LOST":
        if (e.kind === "login") lost = true;
        break;
      default:
        break;
    }
  }

  const out: SceneEffect[] = [];
  for (const [areaId, amount] of exp) if (amount > 0) out.push({ kind: "exp", areaId, amount });
  if (gold > 0) out.push({ kind: "gold", areaId: areaOfGold ?? firstExpArea(exp), amount: gold, coins: coinCount(gold) });
  for (const areaId of areaLevelUps) out.push({ kind: "area-level-up", areaId });
  if (playerLevelUp) out.push({ kind: "player-level-up" });
  if (rankTier !== null) out.push({ kind: "rank-up", toTier: rankTier });
  if (lost) out.push({ kind: "streak-lost" });
  else if (flare !== null) out.push({ kind: "streak-flare", streak: flare });
  return out;
}

function firstExpArea(exp: Map<string | null, number>): string | null {
  for (const key of exp.keys()) if (key) return key;
  return null;
}

/** Flame height for a login streak (design 5.3). */
export function flameHeight(streak: number): number {
  return streak <= 0 ? 0 : streak < 3 ? 0.25 : streak < 7 ? 0.45 : 0.7;
}

/** From 11 days the login bonus is maxed: second core and ground ring. */
export function flameMaxed(streak: number): boolean {
  return streak >= 11;
}

/** Duration of each effect in ms (design 5.1 and 5.2). */
export const EFFECT_MS: Record<SceneEffect["kind"], number> = {
  "player-level-up": 1200,
  "area-level-up": 1000,
  "rank-up": 2400,
  exp: 800,
  gold: 900,
  "streak-flare": 500,
  "streak-lost": 1000,
};
