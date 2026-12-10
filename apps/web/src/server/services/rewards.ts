import { checkPurchase } from "@gamified-life/engine";
import type { CustomReward } from "../../generated/prisma/client";
import { inTransaction, type Db, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError } from "./errors";
import { getAvatar, recordSpend, type LedgerSnapshot } from "./ledger";
import { ERROR_MESSAGES } from "./messages";
import {
  createCustomRewardSchema,
  idSchema,
  parseInput,
  updateCustomRewardSchema,
  type CreateCustomRewardInput,
  type UpdateCustomRewardInput,
} from "./schemas";

export interface CustomRewardDto {
  id: string;
  name: string;
  description: string;
  price: number;
  repeatable: boolean;
  icon: string;
  /** How many times it was claimed. */
  claimCount: number;
  /** Whether it can be claimed now, Gold apart: false for a one-off reward already claimed. */
  available: boolean;
}

function toDto(reward: CustomReward, claimCount: number): CustomRewardDto {
  return {
    id: reward.id,
    name: reward.name,
    description: reward.description,
    price: reward.price,
    repeatable: reward.repeatable,
    icon: reward.icon,
    claimCount,
    available: reward.repeatable || claimCount === 0,
  };
}

async function findReward(db: Db, id: string): Promise<CustomReward> {
  const reward = await db.customReward.findUnique({ where: { id } });
  if (!reward) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return reward;
}

/** Claims per reward: one grouped query over the ledger (`REWARD` rows). */
async function claimCounts(db: Db, ids?: string[]): Promise<Map<string, number>> {
  const rows = await db.transaction.groupBy({
    by: ["sourceId"],
    where: {
      source: "REWARD",
      reversalOfId: null,
      ...(ids ? { sourceId: { in: ids } } : {}),
    },
    _count: { _all: true },
  });
  return new Map(rows.flatMap((r) => (r.sourceId ? [[r.sourceId, r._count._all] as const] : [])));
}

/** Rewards, cheapest first, each with its claim count. */
export async function listCustomRewards(ctx: ServiceContext): Promise<CustomRewardDto[]> {
  const [rewards, counts] = await Promise.all([
    ctx.db.customReward.findMany({
      orderBy: [{ price: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    }),
    claimCounts(ctx.db),
  ]);
  return rewards.map((reward) => toDto(reward, counts.get(reward.id) ?? 0));
}

export async function getCustomReward(ctx: ServiceContext, id: string): Promise<CustomRewardDto> {
  const rewardId = parseInput(idSchema, id);
  const reward = await findReward(ctx.db, rewardId);
  return toDto(reward, (await claimCounts(ctx.db, [rewardId])).get(rewardId) ?? 0);
}

export async function createCustomReward(
  ctx: ServiceContext,
  input: CreateCustomRewardInput,
): Promise<ServiceResult<CustomRewardDto>> {
  const data = parseInput(createCustomRewardSchema, input);
  return { data: toDto(await ctx.db.customReward.create({ data }), 0), events: [] };
}

export async function updateCustomReward(
  ctx: ServiceContext,
  id: string,
  input: UpdateCustomRewardInput,
): Promise<ServiceResult<CustomRewardDto>> {
  const rewardId = parseInput(idSchema, id);
  const data = parseInput(updateCustomRewardSchema, input);
  await findReward(ctx.db, rewardId);
  const reward = await ctx.db.customReward.update({ where: { id: rewardId }, data });
  return {
    data: toDto(reward, (await claimCounts(ctx.db, [rewardId])).get(rewardId) ?? 0),
    events: [],
  };
}

/** Deletes a reward. Tasks that pointed at it are unlinked; its past claims stay in the ledger. */
export async function deleteCustomReward(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const rewardId = parseInput(idSchema, id);
  await findReward(ctx.db, rewardId);
  await ctx.db.customReward.delete({ where: { id: rewardId } });
  return { data: { id: rewardId }, events: [] };
}

export interface ClaimCustomRewardData {
  reward: CustomRewardDto;
  transactionId: string;
  price: number;
  snapshot: LedgerSnapshot;
}

/**
 * Claims a reward (spec §7): spends its price in Gold. `ALREADY_CLAIMED` for a one-off reward that
 * was claimed, `INSUFFICIENT_GOLD` when `gold < price` (nothing is written then).
 */
export async function claimCustomReward(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<ClaimCustomRewardData>> {
  const rewardId = parseInput(idSchema, id);
  return inTransaction(ctx, async (tx) => {
    const reward = await findReward(tx, rewardId);
    const avatar = await getAvatar(tx);
    const claims = (await claimCounts(tx, [rewardId])).get(rewardId) ?? 0;
    const check = checkPurchase(avatar.gold, reward.price, claims > 0, reward.repeatable);
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);
    const spent = await recordSpend(ctx, tx, {
      source: "REWARD",
      sourceId: reward.id,
      price: reward.price,
      label: reward.name,
      itemKind: "reward",
      notification: { kind: "REWARD", title: "Récompense obtenue" },
    });
    return {
      data: {
        reward: toDto(reward, claims + 1),
        transactionId: spent.transactionId,
        price: reward.price,
        snapshot: spent.snapshot,
      },
      events: spent.events,
    };
  });
}
