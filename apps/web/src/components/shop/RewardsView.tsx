"use client";

import { Coins, Gift, Lock, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { canAfford, goldProgress, missingGold } from "@/lib/shop-ui";
import { claimCustomRewardAction, deleteCustomRewardAction } from "@/server/actions/rewards";
import type { CustomRewardDto } from "@/server/services/rewards";
import { AREA_ICONS } from "../ui/AreaIcon";
import { ActionMenu } from "../ui/ActionMenu";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Modal } from "../ui/Modal";
import { RewardForm } from "./RewardForm";
import { ShopHeader } from "./ShopHeader";

function claimedText(n: number): string {
  return n === 0 ? t("reward.claimed.zero") : t(n < 2 ? "reward.claimed.one" : "reward.claimed.other", { n });
}

/** Récompenses: the same grid as the Boutique, with "Réclamer" and a claim count (screens.md section 8). */
export function RewardsView({ rewards, gold }: { rewards: CustomRewardDto[]; gold: number }) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CustomRewardDto | null>(null);
  const [deleting, setDeleting] = useState<CustomRewardDto | null>(null);
  const [claiming, setClaiming] = useState<CustomRewardDto | null>(null);
  const [busy, setBusy] = useState(false);

  function openForm(reward: CustomRewardDto | null) {
    setEditing(reward);
    setFormOpen(true);
  }

  async function confirmClaim() {
    if (!claiming) return;
    setBusy(true);
    const result = await runAction(claimCustomRewardAction, claiming.id, {
      context: { itemNames: { [claiming.id]: claiming.name } },
    });
    setBusy(false);
    setClaiming(null);
    if (!result.ok) router.refresh();
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    await runAction(deleteCustomRewardAction, deleting.id);
    setBusy(false);
    setDeleting(null);
  }

  return (
    <section className="page" aria-busy={busy}>
      <div className="page__head">
        <h1 className="page__title">
          {t("reward.title")} <span className="page__subtitle">· {t("rpg.subtitle.merchant")}</span>
        </h1>
        <button type="button" className="button button--primary page__cta" onClick={() => openForm(null)}>
          <Plus size={20} aria-hidden="true" />
          <span>{t("reward.new")}</span>
        </button>
      </div>
      <ShopHeader gold={gold} current="rewards" />

      {rewards.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><Gift size={48} /></span>
          <p className="empty__title">{t("reward.empty.title")}</p>
          <p className="empty__help">{t("reward.empty.help")}</p>
          <button type="button" className="button button--primary" onClick={() => openForm(null)}>{t("reward.empty.cta")}</button>
        </div>
      ) : (
        <ul className="shop-grid">
          {rewards.map((reward) => {
            const affordable = canAfford(gold, reward.price);
            const done = !reward.available;
            const state = done ? "purchased" : affordable ? "available" : "locked";
            const missing = missingGold(gold, reward.price);
            const percent = Math.floor(goldProgress(gold, reward.price) * 100);
            const Icon = state === "locked" ? Lock : (AREA_ICONS[reward.icon] ?? Gift);
            return (
              <li key={reward.id}>
                <article className="shop-card" data-state={state} aria-label={reward.name}>
                  <div className="shop-card__head">
                    <span className="shop-card__icon" aria-hidden="true"><Icon size={24} /></span>
                    <ActionMenu
                      label={t("shop.menu", { name: reward.name })}
                      actions={[
                        { label: t("common.edit"), onSelect: () => openForm(reward) },
                        { label: t("common.delete"), onSelect: () => setDeleting(reward), danger: true },
                      ]}
                    />
                  </div>
                  <h2 className="shop-card__name">{reward.name}</h2>
                  {reward.description ? <p className="shop-card__desc">{reward.description}</p> : null}
                  <p className="shop-card__price">
                    <Coins size={16} aria-hidden="true" />
                    <span className="num">{t("shop.price", { amount: formatNumber(reward.price) })}</span>
                  </p>
                  <p className="shop-card__meta">
                    <span>{claimedText(reward.claimCount)}</span>
                    {!reward.repeatable ? <span>{t("reward.once")}</span> : null}
                  </p>
                  <span className="shop-card__spacer" />
                  {!done && !affordable ? (
                    <>
                      <p className="shop-card__missing">{t("shop.missing", { amount: formatNumber(missing) })}</p>
                      <span className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={t("shop.missingBar", { percent })}>
                        <span className="progress__fill" style={{ width: `${percent}%` }} />
                      </span>
                    </>
                  ) : null}
                  {done ? (
                    <p className="shop-card__done">{t("reward.doneOnce")}</p>
                  ) : (
                    <button
                      type="button"
                      className="button button--primary"
                      disabled={!affordable}
                      title={affordable ? undefined : t("shop.buyDisabled", { amount: formatNumber(missing) })}
                      aria-label={t("reward.claimLabel", { name: reward.name })}
                      onClick={() => setClaiming(reward)}
                    >
                      {t("reward.claim")}
                    </button>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <button type="button" className="fab" aria-label={t("reward.new")} onClick={() => openForm(null)}>
        <Plus size={24} aria-hidden="true" />
      </button>

      <RewardForm open={formOpen} reward={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title={t("reward.delete.title")}
        message={t("reward.delete.message", { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
      <Modal
        open={claiming !== null}
        onClose={() => setClaiming(null)}
        title={t("reward.confirm.title", { name: claiming?.name ?? "" })}
        footer={
          <>
            <button type="button" className="button button--secondary" onClick={() => setClaiming(null)}>{t("common.cancel")}</button>
            <button type="button" className="button button--primary" disabled={busy} autoFocus data-autofocus onClick={() => void confirmClaim()}>
              {t("reward.claim")}
            </button>
          </>
        }
      >
        {claiming ? (
          <div className="dialog-lines">
            <p>{t("shop.confirm.price", { amount: formatNumber(claiming.price) })}</p>
            <p>{t("reward.confirm.after", { amount: formatNumber(gold - claiming.price) })}</p>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
