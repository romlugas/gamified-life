/** Pure helpers of the Boutique, Récompenses and Statistiques screens (no React, no server import). */

export type MarketTab = "available" | "purchased" | "all";
export const MARKET_TABS: readonly MarketTab[] = ["available", "purchased", "all"];

/** Gold still missing to afford `price` (0 when the balance covers it; a negative balance counts). */
export function missingGold(gold: number, price: number): number {
  return Math.max(0, price - gold);
}

/** Same rule as the engine's `checkPurchase`, for the disabled state of the button. */
export function canAfford(gold: number, price: number): boolean {
  return gold >= price;
}

/** Share of the price the balance covers, 0..1 (the locked card's progress bar). */
export function goldProgress(gold: number, price: number): number {
  if (price <= 0) return 1;
  return Math.min(1, Math.max(0, gold / price));
}

/** Tabs of the Boutique: "Disponibles" (can still be bought), "Achetés" (bought at least once), "Tous". */
export function filterMarketItems<T extends { available: boolean; purchased: boolean }>(
  items: readonly T[],
  tab: MarketTab,
): T[] {
  if (tab === "all") return [...items];
  return items.filter((item) => (tab === "available" ? item.available : item.purchased));
}

/** Level bar of an attribute: 0..1 of the maximum level. */
export function levelProgress(level: number, maxLevel: number): number {
  if (maxLevel <= 0) return 0;
  return Math.min(1, Math.max(0, level / maxLevel));
}

/** Why an upgrade is refused (null when it is possible). Mirrors the engine's `checkStatUpgrade`. */
export function upgradeBlock(
  attribute: { nextCost: number | null },
  wallet: number,
): { reason: "max" } | { reason: "points"; missing: number } | null {
  if (attribute.nextCost === null) return { reason: "max" };
  if (wallet < attribute.nextCost) return { reason: "points", missing: attribute.nextCost - wallet };
  return null;
}
