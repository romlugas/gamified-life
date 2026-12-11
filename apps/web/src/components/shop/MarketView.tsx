"use client";

import { Check, Coins, Lock, Plus, Store, Ticket } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatDay, formatNumber } from "@/lib/format";
import { MARKET_TABS, canAfford, filterMarketItems, goldProgress, missingGold, type MarketTab } from "@/lib/shop-ui";
import { buyMarketItemAction, deleteMarketItemAction } from "@/server/actions/market";
import type { MarketItemDto } from "@/server/services/market";
import { ActionMenu } from "../ui/ActionMenu";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Modal } from "../ui/Modal";
import { CodeBox } from "./CodeBox";
import { MarketItemForm } from "./MarketItemForm";
import { ShopHeader } from "./ShopHeader";

/** Boutique: cards with available / locked / purchased states, buy with confirmation, code reveal (screens.md section 8). */
export function MarketView({ items, gold }: { items: MarketItemDto[]; gold: number }) {
  const router = useRouter();
  const [tab, setTab] = useState<MarketTab>("available");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MarketItemDto | null>(null);
  const [deleting, setDeleting] = useState<MarketItemDto | null>(null);
  const [buying, setBuying] = useState<MarketItemDto | null>(null);
  const [revealed, setRevealed] = useState<{ name: string; code: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const itemNames = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i.name])), [items]);
  const visible = filterMarketItems(items, tab);

  function openForm(item: MarketItemDto | null) {
    setEditing(item);
    setFormOpen(true);
  }

  async function confirmBuy() {
    if (!buying) return;
    const item = buying;
    setBusy(true);
    const result = await runAction(buyMarketItemAction, item.id, { context: { itemNames } });
    setBusy(false);
    setBuying(null);
    if (!result.ok) {
      // The server refused (balance or item changed since the page was read): show the real state.
      router.refresh();
      return;
    }
    const code = result.data.item.discountCode;
    if (code) setRevealed({ name: item.name, code });
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    await runAction(deleteMarketItemAction, deleting.id);
    setBusy(false);
    setDeleting(null);
  }

  return (
    <section className="page" aria-busy={busy}>
      <div className="page__head">
        <h1 className="page__title">
          {t("nav.marketplace")} <span className="page__subtitle">· {t("rpg.subtitle.merchant")}</span>
        </h1>
        <button type="button" className="button button--primary page__cta" onClick={() => openForm(null)}>
          <Plus size={20} aria-hidden="true" />
          <span>{t("shop.new")}</span>
        </button>
      </div>
      <ShopHeader gold={gold} current="market" />

      {items.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><Store size={48} /></span>
          <p className="empty__title">{t("shop.empty.title")}</p>
          <p className="empty__help">{t("shop.empty.help")}</p>
          <button type="button" className="button button--primary" onClick={() => openForm(null)}>{t("shop.empty.cta")}</button>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <div role="group" aria-label={t("shop.filter")} className="segmented">
              {MARKET_TABS.map((value) => (
                <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}>
                  {t(`shop.filter.${value}` as Parameters<typeof t>[0])}
                </button>
              ))}
            </div>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {t(visible.length < 2 ? "shop.count.one" : "shop.count.other", { n: visible.length })}
          </p>
          {visible.length === 0 ? (
            <div className="empty">
              <p className="empty__title">{t(tab === "purchased" ? "shop.noResult.purchased.title" : "shop.noResult.available.title")}</p>
              <p className="empty__help">{t(tab === "purchased" ? "shop.noResult.purchased.help" : "shop.noResult.available.help")}</p>
            </div>
          ) : (
            <ul className="shop-grid">
              {visible.map((item) => (
                <li key={item.id}>
                  <MarketCard
                    item={item}
                    gold={gold}
                    onBuy={() => setBuying(item)}
                    menu={
                      <ActionMenu
                        label={t("shop.menu", { name: item.name })}
                        actions={[
                          { label: t("common.edit"), onSelect: () => openForm(item) },
                          { label: t("common.delete"), onSelect: () => setDeleting(item), danger: true },
                        ]}
                      />
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <button type="button" className="fab" aria-label={t("shop.new")} onClick={() => openForm(null)}>
        <Plus size={24} aria-hidden="true" />
      </button>

      <MarketItemForm open={formOpen} item={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title={t("shop.delete.title")}
        message={t("shop.delete.message", { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
      <Modal
        open={buying !== null}
        onClose={() => setBuying(null)}
        title={t("shop.confirm.title", { name: buying?.name ?? "" })}
        footer={
          <>
            <button type="button" className="button button--secondary" onClick={() => setBuying(null)}>{t("common.cancel")}</button>
            <button type="button" className="button button--primary" disabled={busy} autoFocus data-autofocus onClick={() => void confirmBuy()}>
              {busy ? t("shop.buying") : t("shop.buy")}
            </button>
          </>
        }
      >
        {buying ? (
          <div className="dialog-lines">
            <p>{t("shop.confirm.price", { amount: formatNumber(buying.price) })}</p>
            <p>{t("shop.confirm.after", { amount: formatNumber(gold - buying.price) })}</p>
            <p className="muted">{buying.repeatable ? t("shop.confirm.repeatable") : t("shop.confirm.once")}</p>
          </div>
        ) : null}
      </Modal>
      <Modal
        open={revealed !== null}
        onClose={() => setRevealed(null)}
        title={t("shop.success.title")}
        footer={<button type="button" className="button button--primary" autoFocus data-autofocus onClick={() => setRevealed(null)}>{t("common.close")}</button>}
      >
        {revealed ? (
          <div className="dialog-lines">
            <p><Ticket size={16} aria-hidden="true" /> {t("shop.success.code")}</p>
            <CodeBox code={revealed.code} name={revealed.name} big />
            <p className="muted">{t("shop.success.help")}</p>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

function MarketCard({ item, gold, onBuy, menu }: { item: MarketItemDto; gold: number; onBuy: () => void; menu: React.ReactNode }) {
  const soldOut = !item.available;
  const affordable = canAfford(gold, item.price);
  const state = soldOut ? "purchased" : affordable ? "available" : "locked";
  const missing = missingGold(gold, item.price);
  const percent = Math.floor(goldProgress(gold, item.price) * 100);
  const Icon = state === "locked" ? Lock : state === "purchased" ? Check : Store;
  return (
    <article className="shop-card" data-state={state} aria-label={item.name}>
      <div className="shop-card__head">
        <span className="shop-card__icon" aria-hidden="true"><Icon size={24} /></span>
        {menu}
      </div>
      <h2 className="shop-card__name">{item.name}</h2>
      {item.description ? <p className="shop-card__desc">{item.description}</p> : null}
      <p className="shop-card__price">
        <Coins size={16} aria-hidden="true" />
        <span className="num">{t("shop.price", { amount: formatNumber(item.price) })}</span>
      </p>
      <p className="shop-card__meta">
        <span>{item.repeatable ? t("shop.repeatable") : t("shop.once")}</span>
        {item.hasDiscountCode && !item.purchased ? (
          <span><Ticket size={14} aria-hidden="true" /> {t("shop.hasCode")}</span>
        ) : null}
      </p>
      {item.purchased && item.claimedAt ? (
        <p className="shop-card__done"><Check size={16} aria-hidden="true" /> {t("shop.purchasedOn", { date: formatDay(new Date(item.claimedAt)) })}</p>
      ) : null}
      {item.purchased && item.discountCode ? <CodeBox code={item.discountCode} name={item.name} /> : null}
      <span className="shop-card__spacer" />
      {!soldOut && !affordable ? (
        <>
          <p className="shop-card__missing">{t("shop.missing", { amount: formatNumber(missing) })}</p>
          <span
            className="progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label={t("shop.missingBar", { percent })}
          >
            <span className="progress__fill" style={{ width: `${percent}%` }} />
          </span>
        </>
      ) : null}
      {!soldOut ? (
        <button
          type="button"
          className="button button--primary"
          disabled={!affordable}
          title={affordable ? undefined : t("shop.buyDisabled", { amount: formatNumber(missing) })}
          aria-label={t("shop.buyLabel", { name: item.name })}
          onClick={onBuy}
        >
          {t("shop.buy")}
        </button>
      ) : null}
    </article>
  );
}
