import { MarketView } from "@/components/shop/MarketView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getAvatar, listMarketItems } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function MarketplacePage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [items, avatar] = await Promise.all([listMarketItems(ctx), getAvatar(ctx.db)]);
  return <MarketView items={items} gold={avatar.gold} />;
}
