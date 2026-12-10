import { MarketView } from "@/components/shop/MarketView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getAvatar, getSettings, listMarketItems } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function MarketplacePage() {
  await requireSession();
  const ctx = createContext(getDb());
  const [items, avatar, settings] = await Promise.all([listMarketItems(ctx), getAvatar(ctx.db), getSettings(ctx)]);
  return <MarketView items={items} gold={avatar.gold} sceneMode={settings.sceneMode} reducedMotion={settings.reducedMotion} />;
}
