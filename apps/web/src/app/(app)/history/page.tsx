import { HistoryView } from "@/components/history/HistoryView";
import { buildQuery, DEFAULT_FILTERS } from "@/lib/history-ui";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, listAreas, listTransactions, today } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const day = today(ctx);
  const [initial, areas] = await Promise.all([
    listTransactions(ctx, buildQuery(DEFAULT_FILTERS, day)),
    listAreas(ctx, { includeArchived: true }),
  ]);
  return (
    <HistoryView
      initial={initial}
      areas={areas.map((a) => ({ id: a.id, name: a.name }))}
      today={day}
      timeZone={ctx.timeZone}
      dayStartHour={ctx.dayStartHour}
    />
  );
}
