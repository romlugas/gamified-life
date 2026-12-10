import { levelFromExp, type LevelInfo, type Reward } from "@gamified-life/engine";
import { loadEngineConfig } from "./config";
import { inTransaction, type Db, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError } from "./errors";
import { recordEarn, type LedgerSnapshot } from "./ledger";
import { ERROR_MESSAGES } from "./messages";
import {
  archiveSchema,
  createAreaSchema,
  idSchema,
  manualExpSchema,
  parseInput,
  reorderAreasSchema,
  updateAreaSchema,
  type ArchiveInput,
  type CreateAreaInput,
  type ManualExpInput,
  type UpdateAreaInput,
} from "./schemas";
import type { LifeArea } from "../../generated/prisma/client";

export interface AreaDto extends LevelInfo {
  id: string;
  name: string;
  purpose: string;
  barColor: string;
  icon: string;
  sortOrder: number;
  archived: boolean;
  manualExp: number;
  totalExp: number;
  totalGold: number;
}

const ORDER = [
  { sortOrder: "asc" as const },
  { createdAt: "asc" as const },
  { id: "asc" as const },
];

function toDto(area: LifeArea, areaCurve: Parameters<typeof levelFromExp>[1]): AreaDto {
  return {
    id: area.id,
    name: area.name,
    purpose: area.purpose,
    barColor: area.barColor,
    icon: area.icon,
    sortOrder: area.sortOrder,
    archived: area.archived,
    manualExp: area.manualExp,
    totalExp: area.totalExp,
    totalGold: area.totalGold,
    ...levelFromExp(area.totalExp, areaCurve),
  };
}

async function findArea(db: Db, id: string): Promise<LifeArea> {
  const area = await db.lifeArea.findUnique({ where: { id } });
  if (!area) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return area;
}

/** Life Areas in display order. Archived ones only when asked. */
export async function listAreas(
  ctx: ServiceContext,
  options: { includeArchived?: boolean } = {},
): Promise<AreaDto[]> {
  const config = await loadEngineConfig(ctx.db);
  const areas = await ctx.db.lifeArea.findMany({
    where: options.includeArchived ? {} : { archived: false },
    orderBy: ORDER,
  });
  return areas.map((area) => toDto(area, config.areaCurve));
}

export async function createArea(
  ctx: ServiceContext,
  input: CreateAreaInput,
): Promise<ServiceResult<AreaDto>> {
  const data = parseInput(createAreaSchema, input);
  const config = await loadEngineConfig(ctx.db);
  const area = await inTransaction(ctx, async (tx) => {
    const last = await tx.lifeArea.aggregate({ _max: { sortOrder: true } });
    return tx.lifeArea.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
  });
  return { data: toDto(area, config.areaCurve), events: [] };
}

export async function updateArea(
  ctx: ServiceContext,
  id: string,
  input: UpdateAreaInput,
): Promise<ServiceResult<AreaDto>> {
  const areaId = parseInput(idSchema, id);
  const data = parseInput(updateAreaSchema, input);
  await findArea(ctx.db, areaId);
  const area = await ctx.db.lifeArea.update({ where: { id: areaId }, data });
  const config = await loadEngineConfig(ctx.db);
  return { data: toDto(area, config.areaCurve), events: [] };
}

/** Archives or restores an area. Its history and totals stay; it just leaves the dashboard. */
export async function setAreaArchived(
  ctx: ServiceContext,
  input: ArchiveInput,
): Promise<ServiceResult<AreaDto>> {
  const { id, archived } = parseInput(archiveSchema, input);
  await findArea(ctx.db, id);
  const area = await ctx.db.lifeArea.update({ where: { id }, data: { archived } });
  const config = await loadEngineConfig(ctx.db);
  return { data: toDto(area, config.areaCurve), events: [] };
}

/**
 * Deletes an area that never earned anything. An area with ledger rows must be archived instead:
 * deleting it would detach its history from the ledger and lose its EXP.
 */
export async function deleteArea(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const areaId = parseInput(idSchema, id);
  await inTransaction(ctx, async (tx) => {
    await findArea(tx, areaId);
    if ((await tx.transaction.count({ where: { lifeAreaId: areaId } })) > 0) {
      throw new ServiceError("HAS_HISTORY", ERROR_MESSAGES.HAS_HISTORY);
    }
    await tx.lifeArea.delete({ where: { id: areaId } });
  });
  return { data: { id: areaId }, events: [] };
}

/**
 * Sets the display order. `ids` come first, in the given order; areas that are not listed keep
 * their relative order after them. Unknown ids raise `NOT_FOUND`.
 */
export async function reorderAreas(
  ctx: ServiceContext,
  ids: string[],
): Promise<ServiceResult<AreaDto[]>> {
  const wanted = parseInput(reorderAreasSchema, ids);
  await inTransaction(ctx, async (tx) => {
    const all = await tx.lifeArea.findMany({ orderBy: ORDER, select: { id: true } });
    const known = new Set(all.map((a) => a.id));
    if (wanted.some((id) => !known.has(id))) {
      throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
    }
    const listed = new Set(wanted);
    const order = [...wanted, ...all.map((a) => a.id).filter((id) => !listed.has(id))];
    for (const [index, id] of order.entries()) {
      await tx.lifeArea.update({ where: { id }, data: { sortOrder: index } });
    }
  });
  return { data: await listAreas(ctx, { includeArchived: true }), events: [] };
}

export interface ManualExpData {
  area: AreaDto;
  /** `newManualExp - oldManualExp`; 0 means nothing was written. */
  delta: number;
  transactionId: string | null;
  reward: Reward;
  snapshot: LedgerSnapshot | null;
}

/**
 * Manual EXP of an area (spec §5): the player sets the new value, the service records the
 * difference as one `ADJUSTMENT` ledger row on the area, so area EXP and player EXP both follow
 * and the ledger stays the single source of truth. A negative difference is allowed. Setting the
 * same value writes nothing.
 */
export async function setAreaManualExp(
  ctx: ServiceContext,
  input: ManualExpInput,
): Promise<ServiceResult<ManualExpData>> {
  const { id, manualExp } = parseInput(manualExpSchema, input);
  return inTransaction(ctx, async (tx) => {
    const area = await findArea(tx, id);
    const config = await loadEngineConfig(tx);
    const delta = manualExp - area.manualExp;
    if (delta === 0) {
      return {
        data: {
          area: toDto(area, config.areaCurve),
          delta,
          transactionId: null,
          reward: { exp: 0, gold: 0, statPoints: 0 },
          snapshot: null,
        },
        events: [],
      };
    }
    const reward: Reward = { exp: delta, gold: 0, statPoints: 0 };
    const recorded = await recordEarn(ctx, tx, {
      source: "ADJUSTMENT",
      sourceId: area.id,
      lifeAreaId: area.id,
      reward,
      label: area.name,
      notification: { kind: "ADJUSTMENT", title: "EXP ajustée à la main" },
    });
    const updated = await tx.lifeArea.update({ where: { id }, data: { manualExp } });
    return {
      data: {
        area: toDto(updated, config.areaCurve),
        delta,
        transactionId: recorded.transactionId,
        reward,
        snapshot: recorded.snapshot,
      },
      events: recorded.events,
    };
  });
}
