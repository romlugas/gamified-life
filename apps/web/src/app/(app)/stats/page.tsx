import { StatsView } from "@/components/stats/StatsView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getDashboard, getStats, listTransactions } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [stats, dashboard, ledger] = await Promise.all([
    getStats(ctx),
    getDashboard(ctx),
    // One row, no filter: only the totals of the whole ledger are used.
    listTransactions(ctx, { limit: 1 }),
  ]);
  return (
    <StatsView
      stats={stats}
      summary={{
        level: dashboard.player.level,
        rankName: dashboard.player.rank.name,
        totalExp: dashboard.player.totalExp,
        goldEarned: ledger.totals.goldIn,
        goldSpent: ledger.totals.goldOut,
        pointsEarned: ledger.totals.statPoints,
      }}
    />
  );
}
