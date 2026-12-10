import { checkPurchase, type DomainEvent } from "@gamified-life/engine";
import type { MarketItem } from "../../generated/prisma/client";
import { inTransaction, type Db, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError } from "./errors";
import { getAvatar, recordSpend, type LedgerSnapshot } from "./ledger";
import { iso } from "./links";
import { ERROR_MESSAGES } from "./messages";
import {
  createMarketItemSchema,
  idSchema,
  parseInput,
  updateMarketItemSchema,
  type CreateMarketItemInput,
  type UpdateMarketItemInput,
} from "./schemas";

export interface MarketItemDto {
  id: string;
  name: string;
  description: string;
  price: number;
  repeatable: boolean;
  /** True once the item was bought (for a repeatable item: at least once). */
  purchased: boolean;
  /** ISO 8601 instant of the latest purchase. */
  claimedAt: string | null;
  /** Whether it can be bought now, Gold apart: false for a non-repeatable item already bought. */
  available: boolean;
  /** Tells the form that a code is stored. The code itself is never sent before the purchase. */
  hasDiscountCode: boolean;
  /** `null` until the item is bought, then the code (or `null` when the item has none). */
  discountCode: string | null;
}

/**
 * The discount code leaves the server only for an item that was bought (spec §7). Every function
 * of this module builds its DTOs here, so there is no other path.
 */
function toDto(item: MarketItem): MarketItemDto {
  const purchased = item.claimedAt !== null;
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    repeatable: item.repeatable,
    purchased,
    claimedAt: iso(item.claimedAt),
    available: item.repeatable || !purchased,
    hasDiscountCode: item.discountCode !== null,
    discountCode: purchased ? item.discountCode : null,
  };
}

async function findItem(db: Db, id: string): Promise<MarketItem> {
  const item = await db.marketItem.findUnique({ where: { id } });
  if (!item) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
  return item;
}

/** Items, cheapest first. The `discountCode` of an item that was not bought is always `null`. */
export async function listMarketItems(ctx: ServiceContext): Promise<MarketItemDto[]> {
  const items = await ctx.db.marketItem.findMany({
    orderBy: [{ price: "asc" }, { createdAt: "asc" }, { id: "asc" }],
  });
  return items.map(toDto);
}

export async function getMarketItem(ctx: ServiceContext, id: string): Promise<MarketItemDto> {
  return toDto(await findItem(ctx.db, parseInput(idSchema, id)));
}

export async function createMarketItem(
  ctx: ServiceContext,
  input: CreateMarketItemInput,
): Promise<ServiceResult<MarketItemDto>> {
  const data = parseInput(createMarketItemSchema, input);
  const item = await ctx.db.marketItem.create({ data });
  return { data: toDto(item), events: [] };
}

/** Edits an item. `discountCode` is write-only: send a new code, `null` or `""` to remove it. */
export async function updateMarketItem(
  ctx: ServiceContext,
  id: string,
  input: UpdateMarketItemInput,
): Promise<ServiceResult<MarketItemDto>> {
  const itemId = parseInput(idSchema, id);
  const data = parseInput(updateMarketItemSchema, input);
  await findItem(ctx.db, itemId);
  const item = await ctx.db.marketItem.update({ where: { id: itemId }, data });
  return { data: toDto(item), events: [] };
}

/** Deletes an item. The purchases it caused stay in the ledger. */
export async function deleteMarketItem(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const itemId = parseInput(idSchema, id);
  await findItem(ctx.db, itemId);
  await ctx.db.marketItem.delete({ where: { id: itemId } });
  return { data: { id: itemId }, events: [] };
}

export interface BuyMarketItemData {
  /** The item after the purchase: its `discountCode` is now included. */
  item: MarketItemDto;
  transactionId: string;
  price: number;
  snapshot: LedgerSnapshot;
}

/**
 * Buys an item (spec §7): `ALREADY_CLAIMED` for a non-repeatable item that was bought, then
 * `INSUFFICIENT_GOLD` when `gold < price`. A refused purchase writes nothing. On success: one
 * `SPEND` ledger row (negative Gold), the new balance, one notification, the item's `claimedAt`,
 * and the discount code in the returned item.
 */
export async function buyMarketItem(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<BuyMarketItemData>> {
  const itemId = parseInput(idSchema, id);
  return inTransaction(ctx, async (tx) => {
    const item = await findItem(tx, itemId);
    const avatar = await getAvatar(tx);
    const check = checkPurchase(avatar.gold, item.price, item.claimedAt !== null, item.repeatable);
    if (!check.ok) throw new ServiceError(check.error, ERROR_MESSAGES[check.error]);

    // Claim first, with a condition: two concurrent purchases of a one-off item cannot both win.
    const claimed = await tx.marketItem.updateMany({
      where: { id: itemId, ...(item.repeatable ? {} : { claimedAt: null }) },
      data: { claimedAt: ctx.now },
    });
    if (claimed.count === 0) {
      throw new ServiceError("ALREADY_CLAIMED", ERROR_MESSAGES.ALREADY_CLAIMED);
    }
    const spent = await recordSpend(ctx, tx, {
      source: "MARKET",
      sourceId: item.id,
      price: item.price,
      label: item.name,
      itemKind: "market",
      notification: { kind: "PURCHASE", title: "Achat effectué" },
    });
    const events: DomainEvent[] = spent.events;
    return {
      data: {
        item: toDto(await findItem(tx, itemId)),
        transactionId: spent.transactionId,
        price: item.price,
        snapshot: spent.snapshot,
      },
      events,
    };
  });
}
