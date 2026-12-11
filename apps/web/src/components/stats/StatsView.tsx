"use client";

import Link from "next/link";
import { PlayerHead } from "../avatar/PlayerLook";
import { ChartColumn, Diamond } from "lucide-react";
import { useMemo, useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { levelProgress, upgradeBlock } from "@/lib/shop-ui";
import { updateSettingsAction } from "@/server/actions/settings";
import { upgradeStatAction } from "@/server/actions/stats";
import type { StatAttributeDto, StatsDto } from "@/server/services/stats";
import { Bar } from "../ui/Bar";
import { Modal } from "../ui/Modal";

export interface StatsSummary {
  level: number;
  rankName: string;
  totalExp: number;
  goldEarned: number;
  goldSpent: number;
  pointsEarned: number;
}

/** Statistiques: stat point wallet, attribute bars with the upgrade button (screens.md section 9). */
export function StatsView({ stats, summary }: { stats: StatsDto; summary: StatsSummary }) {
  const [pending, setPending] = useState<StatAttributeDto | null>(null);
  const [dontAsk, setDontAsk] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const attributeNames = useMemo(() => Object.fromEntries(stats.attributes.map((a) => [a.id, a.name])), [stats.attributes]);
  const spent = summary.pointsEarned - stats.wallet;

  async function upgrade(attribute: StatAttributeDto) {
    setBusyId(attribute.id);
    await runAction(upgradeStatAction, attribute.id, { context: { attributeNames } });
    setBusyId(null);
  }

  function request(attribute: StatAttributeDto) {
    if (stats.confirmUpgrade) {
      setDontAsk(false);
      setPending(attribute);
    } else {
      void upgrade(attribute);
    }
  }

  async function confirm() {
    if (!pending) return;
    const attribute = pending;
    setPending(null);
    if (dontAsk) await runAction(updateSettingsAction, { confirmStatUpgrade: false });
    await upgrade(attribute);
  }

  return (
    <section className="page" aria-busy={busyId !== null}>
      <div className="stats-wallet">
        <PlayerHead size="portrait" />
        <h1 className="page__title">{t("stats.title")}</h1>
        <Link href="/personnage" className="link-button">{t("stats.sheetLink")}</Link>
      </div>

      <div className="stats-top">
        <div className="card wallet" role="group" aria-labelledby="wallet-title">
          <h2 className="card__title" id="wallet-title">{t("stats.wallet")}</h2>
          <p className="wallet__value" data-negative={stats.wallet < 0 ? "true" : undefined} aria-live="polite">
            <Diamond size={18} aria-hidden="true" />{" "}
            {t(Math.abs(stats.wallet) < 2 ? "stats.walletValue.one" : "stats.walletValue.other", { n: formatNumber(stats.wallet) })}
          </p>
          <p className="muted">{t("stats.earned", { earned: formatNumber(summary.pointsEarned), spent: formatNumber(spent) })}</p>
          {stats.wallet < 0 ? <p className="field__error">{t("stats.walletNegative")}</p> : null}
        </div>
        <div className="card wallet" role="group" aria-labelledby="summary-title">
          <h2 className="card__title" id="summary-title">{t("stats.summary")}</h2>
          <p>{t("stats.summaryLevel", { level: summary.level, rank: summary.rankName })} · {t("stats.summaryExp", { amount: formatNumber(summary.totalExp) })}</p>
          <p className="muted">{t("stats.summaryGold", { earned: formatNumber(summary.goldEarned), spent: formatNumber(summary.goldSpent) })}</p>
        </div>
      </div>

      <h2 className="section-title">{t("stats.attributes")}</h2>
      {stats.attributes.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><ChartColumn size={48} /></span>
          <p className="empty__title">{t("stats.empty.title")}</p>
          <p className="empty__help">{t("stats.empty.help")}</p>
        </div>
      ) : (
        <ul className="attr-list">
          {stats.attributes.map((attribute) => {
            const block = upgradeBlock(attribute, stats.wallet);
            const busy = busyId === attribute.id;
            const whyId = `attr-why-${attribute.id}`;
            return (
              <li key={attribute.id} className="attr">
                <div className="attr__head">
                  <h3 className="attr__name">
                    <span className="dot" style={{ background: attribute.color }} aria-hidden="true" />
                    {attribute.name}
                  </h3>
                  {attribute.description ? <p className="attr__desc">{attribute.description}</p> : null}
                </div>
                <div className="attr__bar">
                  <Bar
                    progress={levelProgress(attribute.level, attribute.maxLevel)}
                    color={attribute.color}
                    label={t("stats.attribute", { level: attribute.level, max: attribute.maxLevel })}
                  />
                  <span className="attr__level num">
                    {block?.reason === "max" ? t("stats.maxBadge", { level: attribute.level }) : t("stats.level", { level: attribute.level })}
                  </span>
                </div>
                <div className="attr__action">
                  {block?.reason === "max" ? (
                    <span className="badge-max">{t("stats.upgradeMax")}</span>
                  ) : (
                    <>
                      <span className="num">{t("stats.cost", { n: formatNumber(attribute.nextCost ?? 0) })}</span>
                      <button
                        type="button"
                        className="button button--primary"
                        disabled={block !== null || busy}
                        aria-describedby={block ? whyId : undefined}
                        aria-label={t("stats.upgradeLabel", {
                          name: attribute.name, from: attribute.level, to: attribute.level + 1, cost: attribute.nextCost ?? 0,
                        })}
                        title={block?.reason === "points" ? t(block.missing < 2 ? "stats.upgradeBlocked.one" : "stats.upgradeBlocked.other", { n: block.missing }) : undefined}
                        onClick={() => request(attribute)}
                      >
                        {t("stats.upgrade")}
                      </button>
                    </>
                  )}
                  {block?.reason === "points" ? (
                    <p className="attr__why" id={whyId}>
                      {t(block.missing < 2 ? "stats.upgradeBlocked.one" : "stats.upgradeBlocked.other", { n: block.missing })}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <details className="how">
        <summary>{t("stats.howTitle")}</summary>
        <p>{t("stats.how")}</p>
      </details>

      <Modal
        open={pending !== null}
        onClose={() => setPending(null)}
        title={t("stats.confirm.title", { name: pending?.name ?? "" })}
        alert
        footer={
          <>
            <button type="button" className="button button--secondary" autoFocus data-autofocus onClick={() => setPending(null)}>{t("common.cancel")}</button>
            <button type="button" className="button button--primary" onClick={() => void confirm()}>{t("stats.confirm.ok")}</button>
          </>
        }
      >
        {pending ? (
          <div className="dialog-lines">
            <p>
              {t("stats.confirm.message", {
                name: pending.name, from: pending.level, to: pending.level + 1, cost: pending.nextCost ?? 0,
              })}
            </p>
            <label className="check">
              <input type="checkbox" checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} />
              <span>{t("stats.confirm.never")}</span>
            </label>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
