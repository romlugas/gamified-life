import {
  checkLoginClaim,
  loginReward,
  streakBonusPct,
  yesterday,
  type Reward,
} from "@gamified-life/engine";
import { loadEngineConfig } from "./config";
import { inTransaction, today, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError } from "./errors";
import { getAvatar, recordEarn, type LedgerSnapshot } from "./ledger";
import { ERROR_MESSAGES } from "./messages";

export interface ClaimLoginData {
  transactionId: string;
  reward: Reward;
  streak: number;
  bonusPct: number;
  snapshot: LedgerSnapshot;
}

/**
 * Daily login (spec §5, §6): once per game day, EXP and Gold with the login streak bonus, no stat
 * point, no Life Area. Raises `ALREADY_CLAIMED_TODAY` the second time.
 */
export async function claimDailyLogin(ctx: ServiceContext): Promise<ServiceResult<ClaimLoginData>> {
  return inTransaction(ctx, async (tx) => {
    const day = today(ctx);
    const avatar = await getAvatar(tx);
    const check = checkLoginClaim(avatar.lastLoginDay, day);
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);

    const config = await loadEngineConfig(tx);
    const streak = (avatar.lastLoginDay === yesterday(day) ? avatar.loginStreak : 0) + 1;
    const reward = loginReward(
      { loginExp: avatar.loginExp, baseGold: avatar.baseGold, streak },
      config,
    );
    const bonusPct = streakBonusPct(streak, config.loginStreak);

    const recorded = await recordEarn(ctx, tx, {
      source: "LOGIN",
      lifeAreaId: null,
      reward,
      label: `Jour ${streak} de connexion`,
      notification: { kind: "LOGIN", title: "Bonus du jour récupéré" },
    });
    await tx.avatar.update({
      where: { id: avatar.id },
      data: { loginStreak: streak, lastLoginDay: day },
    });
    return {
      data: {
        transactionId: recorded.transactionId,
        reward,
        streak,
        bonusPct,
        snapshot: recorded.snapshot,
      },
      events: [...recorded.events, { type: "STREAK_UPDATED", kind: "login", streak, bonusPct }],
    };
  });
}
