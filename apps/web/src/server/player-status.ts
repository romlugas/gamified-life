import { getDb } from "./db";
import type { AvatarCharacter } from "./services/schemas";
import { createContext, getDashboard, type DashboardDto } from "./services";

/** What the top bar and the navigation badges show (screens.md section 0). */
export interface PlayerStatus {
  level: number;
  /** 0 to 100, EXP progress inside the current level. */
  levelPercent: number;
  gold: number;
  statPoints: number;
  loginStreak: number;
  unreadNotifications: number;
  /** Current rank tier and name, for the top bar thumbnail (alt text and appearance). */
  rankTier: number;
  rankName: string;
  /** The chosen character; null before the one-time choice. */
  character: AvatarCharacter | null;
}

/** Pure mapping of the dashboard read model: no query and no game rule here. */
export function toPlayerStatus(dashboard: DashboardDto, character: AvatarCharacter | null = null): PlayerStatus {
  return {
    level: dashboard.player.level,
    levelPercent: Math.min(Math.floor(dashboard.player.progress * 100), 100),
    gold: dashboard.gold,
    statPoints: dashboard.statPoints,
    loginStreak: dashboard.login.streak,
    unreadNotifications: dashboard.unreadNotifications,
    rankTier: dashboard.player.rank.tier,
    rankName: dashboard.player.rank.name,
    character,
  };
}

/** One dashboard read per layout render (revalidated by every action). Null when it fails. */
export async function getPlayerStatus(character: AvatarCharacter | null): Promise<PlayerStatus | null> {
  try {
    return toPlayerStatus(await getDashboard(createContext(getDb())), character);
  } catch {
    return null;
  }
}
