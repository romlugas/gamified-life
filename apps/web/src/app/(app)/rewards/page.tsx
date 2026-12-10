import { RewardsView } from "@/components/shop/RewardsView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getAvatar, listCustomRewards } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function RewardsPage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [rewards, avatar] = await Promise.all([listCustomRewards(ctx), getAvatar(ctx.db)]);
  return <RewardsView rewards={rewards} gold={avatar.gold} />;
}
