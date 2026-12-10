import { DEFAULT_CONFIG, levelFromExp } from "@gamified-life/engine";
import { getDb } from "./db";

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

export function toPlayerStatus(
  avatar: { totalExp: number; gold: number; statPoints: number; loginStreak: number },
  unreadNotifications: number,
): PlayerStatus {
  const info = levelFromExp(avatar.totalExp, DEFAULT_CONFIG.playerCurve);
  return {
    level: info.level,
    levelPercent: Math.floor(info.progress * 100),
    gold: avatar.gold,
    statPoints: avatar.statPoints,
    loginStreak: avatar.loginStreak,
    unreadNotifications,
  };
}

/** One query pair per layout render (revalidated by every action). Null when no avatar yet. */
export async function getPlayerStatus(): Promise<PlayerStatus | null> {
  try {
    const db = getDb();
    const [avatar, unread] = await Promise.all([
      db.avatar.findFirst(),
      db.notification.count({ where: { readAt: null } }),
    ]);
    return avatar ? toPlayerStatus(avatar, unread) : null;
  } catch {
    return null;
  }
}
