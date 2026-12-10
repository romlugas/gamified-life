import { Coins } from "lucide-react";
import Link from "next/link";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";

/** Balance strip and the Boutique / Récompenses switch shared by both pages (screens.md section 8). */
export function ShopHeader({ gold, current }: { gold: number; current: "market" | "rewards" }) {
  const negative = gold < 0;
  return (
    <div className="balance">
      <p className="balance__amount" data-negative={negative ? "true" : undefined}>
        <span className="balance__label">{t("shop.balance")}</span>
        <Coins size={20} aria-hidden="true" />
        <span className="num">{formatNumber(gold)}</span>
      </p>
      <nav className="shop-switch" aria-label={t("shop.switch")}>
        <Link href="/marketplace" aria-current={current === "market" ? "page" : undefined}>{t("shop.tab.market")}</Link>
        <Link href="/rewards" aria-current={current === "rewards" ? "page" : undefined}>{t("shop.tab.rewards")}</Link>
      </nav>
      {negative ? <p className="balance__help" role="status">{t("shop.balanceNegative")}</p> : null}
    </div>
  );
}
