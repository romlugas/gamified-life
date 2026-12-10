import { NotificationsView } from "@/components/notifications/NotificationsView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, listNotifications, readClockSettings, today } from "@/server/services";

export default async function NotificationsPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const initial = await listNotifications(ctx, { limit: 30 });
  const { timeZone, dayStartHour } = readClockSettings();
  return <NotificationsView initial={initial} today={today(ctx)} timeZone={timeZone} dayStartHour={dayStartHour} />;
}
