import {
  levelFromExp,
  loginReward,
  rankForLevel,
  streakBonusPct,
  type LevelInfo,
  type RankDef,
  type Reward,
} from "@gamified-life/engine";
import { AVATAR_ID } from "../seed";
import { loadEngineConfig } from "./config";
import { today, type ServiceContext, type ServiceResult } from "./context";
import { getAvatar } from "./ledger";
import { effectiveStreak } from "./streak";
import { parseInput, updateAvatarSchema, type UpdateAvatarInput } from "./schemas";
import { ServiceError } from "./errors";
import { ERROR_MESSAGES } from "./messages";

export interface AvatarDto {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  /** Base EXP and Gold of the daily login (editable, spec §5). */
  loginExp: number;
  baseGold: number;
}

export interface PlayerDto extends LevelInfo {
  totalExp: number;
  /** EXP earned today (game day), net of reversals and manual changes. */
  expToday: number;
  rank: RankDef;
  /** The next tier, or null at the top rank. */
  nextRank: RankDef | null;
  /** Levels missing to reach `nextRank`, or null at the top rank. */
  levelsToNextRank: number | null;
}

export interface LoginDto {
  /** Streak of the "today or yesterday" rule (0 when it is broken). */
  streak: number;
  lastLoginDay: string | null;
  claimedToday: boolean;
  /** Streak the next claim would reach. */
  nextStreak: number;
  /** What the next claim would give (`loginReward()` for `nextStreak`): the button's preview. */
  reward: Reward;
  bonusPct: number;
}

export interface AreaSummaryDto extends LevelInfo {
  id: string;
  name: string;
  purpose: string;
  barColor: string;
  icon: string;
  sortOrder: number;
  manualExp: number;
  totalExp: number;
  totalGold: number;
  /** EXP earned today in this area (one grouped sum over today's ledger rows). */
  expToday: number;
}

export interface DashboardDto {
  /** The current game day, `YYYY-MM-DD`. */
  today: string;
  avatar: AvatarDto;
  player: PlayerDto;
  gold: number;
  statPoints: number;
  login: LoginDto;
  /** Non-archived Life Areas, in display order. */
  areas: AreaSummaryDto[];
  unreadNotifications: number;
}

/** Everything the home screen needs, in one read (spec §5, §6, ADR 0001 D3). */
export async function getDashboard(ctx: ServiceContext): Promise<DashboardDto> {
  const { db } = ctx;
  const day = today(ctx);
  const [avatar, config, areas, expTodayRows, unreadNotifications] = await Promise.all([
    getAvatar(db),
    loadEngineConfig(db),
    db.lifeArea.findMany({
      where: { archived: false },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    }),
    db.transaction.groupBy({ by: ["lifeAreaId"], where: { gameDay: day }, _sum: { exp: true } }),
    db.notification.count({ where: { readAt: null } }),
  ]);

  const expTodayByArea = new Map<string | null, number>();
  let playerExpToday = 0;
  for (const row of expTodayRows) {
    const exp = row._sum.exp ?? 0;
    expTodayByArea.set(row.lifeAreaId, exp);
    playerExpToday += exp;
  }

  const level = levelFromExp(avatar.totalExp, config.playerCurve);
  const rank = rankForLevel(level.level, config.ranks);
  const nextRank = config.ranks.find((r) => r.tier === rank.tier + 1) ?? null;

  const streak = effectiveStreak(avatar.loginStreak, avatar.lastLoginDay, day);
  const nextStreak = streak + 1;
  const claimedToday = avatar.lastLoginDay === day;

  return {
    today: day,
    avatar: {
      name: avatar.name,
      primaryColor: avatar.primaryColor,
      secondaryColor: avatar.secondaryColor,
      loginExp: avatar.loginExp,
      baseGold: avatar.baseGold,
    },
    player: {
      ...level,
      totalExp: avatar.totalExp,
      expToday: playerExpToday,
      rank,
      nextRank,
      levelsToNextRank: nextRank ? Math.max(nextRank.minLevel - level.level, 0) : null,
    },
    gold: avatar.gold,
    statPoints: avatar.statPoints,
    login: {
      streak,
      lastLoginDay: avatar.lastLoginDay,
      claimedToday,
      nextStreak,
      reward: loginReward(
        { loginExp: avatar.loginExp, baseGold: avatar.baseGold, streak: nextStreak },
        config,
      ),
      bonusPct: streakBonusPct(nextStreak, config.loginStreak),
    },
    areas: areas.map((area) => ({
      id: area.id,
      name: area.name,
      purpose: area.purpose,
      barColor: area.barColor,
      icon: area.icon,
      sortOrder: area.sortOrder,
      manualExp: area.manualExp,
      totalExp: area.totalExp,
      totalGold: area.totalGold,
      expToday: expTodayByArea.get(area.id) ?? 0,
      ...levelFromExp(area.totalExp, config.areaCurve),
    })),
    unreadNotifications,
  };
}

/** Updates the avatar's name, colors, login EXP and base Gold (any subset). */
export async function updateAvatar(
  ctx: ServiceContext,
  input: UpdateAvatarInput,
): Promise<ServiceResult<AvatarDto>> {
  const data = parseInput(updateAvatarSchema, input);
  const result = await ctx.db.avatar
    .update({ where: { id: AVATAR_ID }, data })
    .catch((error: { code?: string }) => {
      if (error.code === "P2025") throw new ServiceError("NOT_SET_UP", ERROR_MESSAGES.NOT_SET_UP);
      throw error;
    });
  return {
    data: {
      name: result.name,
      primaryColor: result.primaryColor,
      secondaryColor: result.secondaryColor,
      loginExp: result.loginExp,
      baseGold: result.baseGold,
    },
    events: [],
  };
}
