import { getDb } from "./db";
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
}

/** Pure mapping of the dashboard read model: no query and no game rule here. */
export function toPlayerStatus(dashboard: DashboardDto): PlayerStatus {
  return {
    level: dashboard.player.level,
    levelPercent: Math.min(Math.floor(dashboard.player.progress * 100), 100),
    gold: dashboard.gold,
    statPoints: dashboard.statPoints,
    loginStreak: dashboard.login.streak,
    unreadNotifications: dashboard.unreadNotifications,
  };
}

/** One dashboard read per layout render (revalidated by every action). Null when it fails. */
export async function getPlayerStatus(): Promise<PlayerStatus | null> {
  try {
    return toPlayerStatus(await getDashboard(createContext(getDb())));
  } catch {
    return null;
  }
}
