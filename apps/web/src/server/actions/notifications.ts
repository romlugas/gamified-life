"use server";

import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notifications";
import type { ListNotificationsInput } from "../services/schemas";
import { runAction } from "./result";

/** One page of notifications (for "load more"); the bell's first page is read by the layout. */
export async function listNotificationsAction(input?: ListNotificationsInput) {
  return runAction(
    async (ctx) => ({ data: await listNotifications(ctx, input ?? {}), events: [] }),
    {
      revalidate: false,
    },
  );
}

export async function markNotificationReadAction(id: string) {
  return runAction((ctx) => markNotificationRead(ctx, id));
}

export async function markAllNotificationsReadAction() {
  return runAction((ctx) => markAllNotificationsRead(ctx));
}
