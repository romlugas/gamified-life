import type { PrismaClient } from "../generated/prisma/client";

/** Fixed id of the singleton avatar. */
export const AVATAR_ID = "avatar";
/** Setting that records that the initial content (stats, samples) was written once. */
export const SEED_MARKER_KEY = "seed.initialContent";

/** Default ranks, spec docs/spec/engine.md section 3 (names in French, the UI language). */
export const DEFAULT_RANKS = [
  { tier: 1, minLevel: 1, name: "Novice" },
  { tier: 2, minLevel: 5, name: "Apprenti" },
  { tier: 3, minLevel: 10, name: "Aventurier" },
  { tier: 4, minLevel: 15, name: "Explorateur" },
  { tier: 5, minLevel: 20, name: "Vétéran" },
  { tier: 6, minLevel: 30, name: "Élite" },
  { tier: 7, minLevel: 40, name: "Champion" },
  { tier: 8, minLevel: 50, name: "Maître" },
  { tier: 9, minLevel: 65, name: "Grand maître" },
  { tier: 10, minLevel: 80, name: "Légende" },
] as const;

export const DEFAULT_SETTINGS = [
  { key: "theme", value: "dark" },
  { key: "sceneMode", value: "auto" },
  /** `auto` follows `prefers-reduced-motion`; `on` always reduces motion; `off` never does. */
  { key: "reducedMotion", value: "auto" },
  /** Ask for a confirmation before spending stat points (the "Ne plus demander" checkbox). */
  { key: "confirmStatUpgrade", value: true },
] as const;

export const DEFAULT_STAT_ATTRIBUTES = [
  { name: "Force", description: "Puissance physique et énergie.", color: "#ef4444" },
  { name: "Intelligence", description: "Apprentissage, logique et réflexion.", color: "#3b82f6" },
  { name: "Sagesse", description: "Recul, patience et bonnes décisions.", color: "#8b5cf6" },
  { name: "Charisme", description: "Relations, communication et influence.", color: "#ec4899" },
  { name: "Vitalité", description: "Santé, sommeil et récupération.", color: "#22c55e" },
  { name: "Discipline", description: "Constance, rigueur et maîtrise de soi.", color: "#f59e0b" },
] as const;

export const DEFAULT_MARKET_ITEMS = [
  {
    name: "Soirée jeux vidéo",
    description: "Une soirée entière à jouer sans culpabiliser.",
    price: 300,
  },
  {
    name: "Repas au restaurant",
    description: "Un bon repas dans le restaurant de ton choix.",
    price: 600,
  },
  {
    name: "Journée de repos",
    description: "Une journée sans obligation, rien que pour toi.",
    price: 1000,
  },
] as const;

export const DEFAULT_CUSTOM_REWARDS = [
  {
    name: "Épisode de série",
    description: "Un épisode de ta série du moment.",
    price: 50,
    icon: "📺",
  },
  { name: "Pause café", description: "Un café en prenant le temps.", price: 20, icon: "☕" },
] as const;

export interface SeedResult {
  /** True when the stat attributes and sample items were written by this run. */
  initialContentWritten: boolean;
}

/**
 * Writes the default data. Safe to run at every startup:
 * - The avatar, the ranks and the settings are created only when missing (upsert with an empty
 *   update), so renames and edits made by the player are never overwritten.
 * - The stat attributes and the sample Marketplace items and rewards are written once, guarded by a
 *   marker setting. A sample the player deleted does not come back.
 * Everything runs in one transaction, so an interrupted run leaves nothing half written.
 */
export async function seedDatabase(db: PrismaClient): Promise<SeedResult> {
  return db.$transaction(async (tx) => {
    await tx.avatar.upsert({
      where: { id: AVATAR_ID },
      create: {
        id: AVATAR_ID,
        name: "Héros",
        primaryColor: "#6366f1",
        secondaryColor: "#f59e0b",
        loginExp: 20,
        baseGold: 10,
      },
      update: {},
    });

    for (const rank of DEFAULT_RANKS) {
      await tx.rank.upsert({ where: { tier: rank.tier }, create: rank, update: {} });
    }

    for (const setting of DEFAULT_SETTINGS) {
      await tx.setting.upsert({
        where: { key: setting.key },
        create: { key: setting.key, value: setting.value },
        update: {},
      });
    }

    const marker = await tx.setting.findUnique({ where: { key: SEED_MARKER_KEY } });
    if (marker) return { initialContentWritten: false };

    await tx.statAttribute.createMany({
      data: DEFAULT_STAT_ATTRIBUTES.map((stat, index) => ({ ...stat, sortOrder: index })),
    });
    await tx.marketItem.createMany({
      data: DEFAULT_MARKET_ITEMS.map((item) => ({ ...item, repeatable: false })),
    });
    await tx.customReward.createMany({
      data: DEFAULT_CUSTOM_REWARDS.map((reward) => ({ ...reward, repeatable: true })),
    });
    await tx.setting.create({ data: { key: SEED_MARKER_KEY, value: { version: 1 } } });
    return { initialContentWritten: true };
  });
}
