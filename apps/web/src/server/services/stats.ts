import {
  checkStatUpgrade,
  statUpgradeCost,
  type DomainEvent,
  type EngineConfig,
} from "@gamified-life/engine";
import type { StatAttribute } from "../../generated/prisma/client";
import { loadEngineConfig } from "./config";
import { inTransaction, type Db, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError } from "./errors";
import { getAvatar } from "./ledger";
import { ERROR_MESSAGES } from "./messages";
import {
  createStatAttributeSchema,
  idSchema,
  parseInput,
  updateStatAttributeSchema,
  type CreateStatAttributeInput,
  type UpdateStatAttributeInput,
} from "./schemas";
import { getConfirmStatUpgrade } from "./settings";

export interface StatAttributeDto {
  id: string;
  name: string;
  description: string;
  color: string;
  level: number;
  maxLevel: number;
  sortOrder: number;
  /** Stat points needed for the next level; null at the maximum level. */
  nextCost: number | null;
  /** True when the wallet covers `nextCost`. */
  canUpgrade: boolean;
}

export interface StatsDto {
  /** Unspent stat points (earned minus what upgrades cost). It can be negative after a reversal. */
  wallet: number;
  /** Whether the UI asks for a confirmation before an upgrade (setting `confirmStatUpgrade`). */
  confirmUpgrade: boolean;
  maxLevel: number;
  attributes: StatAttributeDto[];
}

const ORDER = [
  { sortOrder: "asc" as const },
  { createdAt: "asc" as const },
  { id: "asc" as const },
];

function toDto(attribute: StatAttribute, wallet: number, config: EngineConfig): StatAttributeDto {
  const maxLevel = config.statUpgrade.maxLevel;
  const atMax = attribute.level >= maxLevel;
  const nextCost = atMax ? null : statUpgradeCost(attribute.level, config);
  return {
    id: attribute.id,
    name: attribute.name,
    description: attribute.description,
    color: attribute.color,
    level: attribute.level,
    maxLevel,
    sortOrder: attribute.sortOrder,
    nextCost,
    canUpgrade: nextCost !== null && wallet >= nextCost,
  };
}

async function findAttribute(db: Db, id: string): Promise<StatAttribute> {
  const attribute = await db.statAttribute.findUnique({ where: { id } });
  if (!attribute) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return attribute;
}

/** The Stats screen: the wallet and every attribute with the cost of its next level. */
export async function getStats(ctx: ServiceContext): Promise<StatsDto> {
  const [avatar, config, attributes, confirmUpgrade] = await Promise.all([
    getAvatar(ctx.db),
    loadEngineConfig(ctx.db),
    ctx.db.statAttribute.findMany({ orderBy: ORDER }),
    getConfirmStatUpgrade(ctx.db),
  ]);
  return {
    wallet: avatar.statPoints,
    confirmUpgrade,
    maxLevel: config.statUpgrade.maxLevel,
    attributes: attributes.map((a) => toDto(a, avatar.statPoints, config)),
  };
}

export async function createStatAttribute(
  ctx: ServiceContext,
  input: CreateStatAttributeInput,
): Promise<ServiceResult<StatAttributeDto>> {
  const data = parseInput(createStatAttributeSchema, input);
  const [avatar, config] = await Promise.all([getAvatar(ctx.db), loadEngineConfig(ctx.db)]);
  const attribute = await inTransaction(ctx, async (tx) => {
    const last = await tx.statAttribute.aggregate({ _max: { sortOrder: true } });
    return tx.statAttribute.create({
      data: { color: "#6366f1", ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
  });
  return { data: toDto(attribute, avatar.statPoints, config), events: [] };
}

export async function updateStatAttribute(
  ctx: ServiceContext,
  id: string,
  input: UpdateStatAttributeInput,
): Promise<ServiceResult<StatAttributeDto>> {
  const attributeId = parseInput(idSchema, id);
  const data = parseInput(updateStatAttributeSchema, input);
  await findAttribute(ctx.db, attributeId);
  const attribute = await ctx.db.statAttribute.update({ where: { id: attributeId }, data });
  const [avatar, config] = await Promise.all([getAvatar(ctx.db), loadEngineConfig(ctx.db)]);
  return { data: toDto(attribute, avatar.statPoints, config), events: [] };
}

/** Deletes an attribute that was never upgraded; otherwise `HAS_HISTORY` (upgrades are not reversible). */
export async function deleteStatAttribute(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const attributeId = parseInput(idSchema, id);
  await inTransaction(ctx, async (tx) => {
    await findAttribute(tx, attributeId);
    if ((await tx.statTransaction.count({ where: { attributeId } })) > 0) {
      throw new ServiceError("HAS_HISTORY", ERROR_MESSAGES.HAS_HISTORY);
    }
    await tx.statAttribute.delete({ where: { id: attributeId } });
  });
  return { data: { id: attributeId }, events: [] };
}

export interface UpgradeStatData {
  attribute: StatAttributeDto;
  /** Id of the `StatTransaction` row. */
  statTransactionId: string;
  from: number;
  to: number;
  cost: number;
  /** Stat points left. */
  wallet: number;
}

/**
 * Raises an attribute by one level (spec §7): costs `1 + floor(level / 5)` stat points, up to the
 * maximum level (`MAX_LEVEL`), refused with `INSUFFICIENT_STAT_POINTS` when the wallet is short.
 * Writes one `StatTransaction` and one notification. Not reversible.
 */
export async function upgradeStat(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<UpgradeStatData>> {
  const attributeId = parseInput(idSchema, id);
  return inTransaction(ctx, async (tx) => {
    const attribute = await findAttribute(tx, attributeId);
    const avatar = await getAvatar(tx);
    const config = await loadEngineConfig(tx);
    const check = checkStatUpgrade(avatar.statPoints, attribute.level, config);
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);
    const { cost } = check;
    const from = attribute.level;
    const to = from + 1;

    // Conditional debit: the wallet can never be pushed below the cost, even by a race.
    const debited = await tx.avatar.updateMany({
      where: { id: avatar.id, statPoints: { gte: cost } },
      data: { statPoints: { decrement: cost } },
    });
    if (debited.count === 0) {
      throw new ServiceError("INSUFFICIENT_STAT_POINTS", ERROR_MESSAGES.INSUFFICIENT_STAT_POINTS);
    }
    const row = await tx.statTransaction.create({
      data: { attributeId, fromLevel: from, toLevel: to, cost },
    });
    const upgraded = await tx.statAttribute.update({
      where: { id: attributeId },
      data: { level: to },
    });
    await tx.notification.create({
      data: {
        kind: "STAT_UPGRADE",
        title: "Statistique améliorée",
        body: `${attribute.name} : niveau ${from} → ${to} · −${cost} pt${cost > 1 ? "s" : ""} de stat`,
      },
    });
    const wallet = avatar.statPoints - cost;
    const events: DomainEvent[] = [{ type: "STAT_UPGRADED", attributeId, from, to, cost }];
    return {
      data: {
        attribute: toDto(upgraded, wallet, config),
        statTransactionId: row.id,
        from,
        to,
        cost,
        wallet,
      },
      events,
    };
  });
}
