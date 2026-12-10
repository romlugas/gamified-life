import { inTransaction, type ServiceContext, type ServiceResult } from "./context";
import { ServiceError } from "./errors";
import { ERROR_MESSAGES } from "./messages";
import {
  idSchema,
  listNotificationsSchema,
  parseInput,
  type ListNotificationsInput,
} from "./schemas";
import type { Notification } from "../../generated/prisma/client";

export interface NotificationDto {
  id: string;
  kind: string;
  title: string;
  body: string;
  exp: number;
  gold: number;
  read: boolean;
  /** ISO 8601 instants (UTC), so the value survives a server action round trip. */
  readAt: string | null;
  createdAt: string;
  transactionId: string | null;
}

export interface NotificationPage {
  items: NotificationDto[];
  /** Pass it back as `cursor` for the next page; null on the last page. */
  nextCursor: string | null;
  unreadCount: number;
}

function toDto(n: Notification): NotificationDto {
  return {
    id: n.id,
    kind: n.kind,
    title: n.title,
    body: n.body,
    exp: n.exp,
    gold: n.gold,
    read: n.readAt !== null,
    readAt: n.readAt?.toISOString() ?? null,
    createdAt: n.createdAt.toISOString(),
    transactionId: n.transactionId,
  };
}

export const DEFAULT_PAGE_SIZE = 20;

export async function countUnread(ctx: ServiceContext): Promise<number> {
  return ctx.db.notification.count({ where: { readAt: null } });
}

/** Notifications, newest first, with cursor pagination (`limit` 1-100, default 20). */
export async function listNotifications(
  ctx: ServiceContext,
  input: ListNotificationsInput = {},
): Promise<NotificationPage> {
  const {
    limit = DEFAULT_PAGE_SIZE,
    cursor,
    unreadOnly,
  } = parseInput(listNotificationsSchema, input);
  const rows = await ctx.db.notification.findMany({
    where: unreadOnly ? { readAt: null } : {},
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    // The cursor row is the last item of the previous page: skip it.
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);
  return {
    items: items.map(toDto),
    nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    unreadCount: await countUnread(ctx),
  };
}

export async function markNotificationRead(
  ctx: ServiceContext,
  id: string,
): Promise<ServiceResult<{ unreadCount: number }>> {
  const notificationId = parseInput(idSchema, id);
  return inTransaction(ctx, async (tx) => {
    const found = await tx.notification.findUnique({ where: { id: notificationId } });
    if (!found) throw new ServiceError("NOT_FOUND", ERROR_MESSAGES.NOT_FOUND);
    if (found.readAt === null) {
      await tx.notification.update({ where: { id: notificationId }, data: { readAt: ctx.now } });
    }
    return {
      data: { unreadCount: await tx.notification.count({ where: { readAt: null } }) },
      events: [],
    };
  });
}

export async function markAllNotificationsRead(
  ctx: ServiceContext,
): Promise<ServiceResult<{ marked: number; unreadCount: number }>> {
  const { count } = await ctx.db.notification.updateMany({
    where: { readAt: null },
    data: { readAt: ctx.now },
  });
  return { data: { marked: count, unreadCount: 0 }, events: [] };
}
