"use client";

import { History, SlidersHorizontal, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatDate, formatNumber, formatSigned, formatTime } from "@/lib/format";
import { dayRelation, dayToDate, groupByGameDay } from "@/lib/game-ui";
import {
  DEFAULT_FILTERS, DIRECTIONS, PERIODS, SOURCES, SOURCE_LABEL, activeFilterCount, buildQuery, undoableRowIds,
  type Direction, type HistoryFilters, type Period, type Source,
} from "@/lib/history-ui";
import { undoHabitAction } from "@/server/actions/habits";
import { listTransactionsAction } from "@/server/actions/transactions";
import type { TransactionDto, TransactionPage } from "@/server/services/transactions";

export interface AreaOption {
  id: string;
  name: string;
}

function sign(value: number): "pos" | "neg" | undefined {
  return value > 0 ? "pos" : value < 0 ? "neg" : undefined;
}

function Amount({ value, kind }: { value: number; kind: "exp" | "gold" | "points" }) {
  if (value === 0) return <span className="amt" />;
  return <span className="amt" data-kind={kind} data-sign={sign(value)}>{formatSigned(value)}</span>;
}

/** Historique: the ledger with filters, period totals, linked reversals and "Charger plus" (screens.md section 11). */
export function HistoryView({
  initial, areas, today, timeZone, dayStartHour,
}: {
  initial: TransactionPage; areas: AreaOption[]; today: string; timeZone: string; dayStartHour: number;
}) {
  const [filters, setFilters] = useState<HistoryFilters>(DEFAULT_FILTERS);
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [totals, setTotals] = useState(initial.totals);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const latest = useRef(0);

  async function load(next: HistoryFilters, from: string | undefined) {
    const request = ++latest.current;
    setBusy(true);
    setFailed(false);
    const result = await runAction(listTransactionsAction, buildQuery(next, today, from));
    if (request !== latest.current) return; // a newer filter change won
    setBusy(false);
    if (!result.ok) {
      setFailed(true);
      return;
    }
    setItems((current) => (from ? [...current, ...result.data.items] : result.data.items));
    setCursor(result.data.nextCursor);
    setTotals(result.data.totals);
  }

  function change(patch: Partial<HistoryFilters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    void load(next, undefined);
  }

  async function undo(row: TransactionDto) {
    if (!row.sourceId) return;
    setBusy(true);
    const result = await runAction(undoHabitAction, row.sourceId);
    if (result.ok) await load(filters, undefined);
    else setBusy(false);
  }

  const undoable = undoableRowIds(items, today);
  const groups = groupByGameDay(items, timeZone, dayStartHour);
  const filterCount = activeFilterCount(filters);
  const unfiltered = filterCount === 0;

  function sourceLabel(row: TransactionDto): string {
    return t(SOURCE_LABEL[row.source as Source] ?? "history.source.ADJUSTMENT");
  }
  function dayHeading(day: string): string {
    const relation = dayRelation(day, today);
    return relation === "today" ? t("notif.today") : relation === "yesterday" ? t("notif.yesterday") : formatDate(dayToDate(day));
  }
  function tags(row: TransactionDto) {
    return (
      <>
        {row.reversalOfId ? <span className="hist-tag"><Undo2 size={12} aria-hidden="true" /> {t("history.reversal")}</span> : null}
        {row.reversed ? <span className="hist-tag">{t("history.reversed")}</span> : null}
      </>
    );
  }
  function undoButton(row: TransactionDto) {
    return undoable.has(row.id) ? (
      <button type="button" className="link-button" disabled={busy} aria-label={t("history.undoLabel", { name: row.label })} onClick={() => void undo(row)}>
        {t("history.undo")}
      </button>
    ) : null;
  }

  return (
    <section className="page" aria-busy={busy}>
      <h1 className="page__title">{t("history.title")}</h1>

      <div className="hist-toolbar" data-collapsed={open ? undefined : "true"}>
        <button type="button" className="button button--secondary hist-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span>{filterCount > 0 ? t("history.filtersCount", { n: filterCount }) : t("history.filters")}</span>
        </button>
        <label className="hist-filter">
          <span>{t("history.filterSource")}</span>
          <select value={filters.source} onChange={(e) => change({ source: e.target.value as Source | "" })}>
            <option value="">{t("history.allSources")}</option>
            {SOURCES.map((source) => <option key={source} value={source}>{t(SOURCE_LABEL[source])}</option>)}
          </select>
        </label>
        <label className="hist-filter">
          <span>{t("history.filterArea")}</span>
          <select value={filters.lifeAreaId} onChange={(e) => change({ lifeAreaId: e.target.value })}>
            <option value="">{t("history.allAreas")}</option>
            {areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
          </select>
        </label>
        <label className="hist-filter">
          <span>{t("history.filterPeriod")}</span>
          <select value={filters.period} onChange={(e) => change({ period: e.target.value as Period })}>
            {PERIODS.map((period) => <option key={period} value={period}>{t(`history.period.${period}` as Parameters<typeof t>[0])}</option>)}
          </select>
        </label>
        <div role="group" aria-label={t("history.filterDirection")} className="segmented">
          {DIRECTIONS.map((direction) => (
            <button key={direction} type="button" aria-pressed={filters.direction === direction} onClick={() => change({ direction: direction as Direction })}>
              {t(`history.direction.${direction}` as Parameters<typeof t>[0])}
            </button>
          ))}
        </div>
      </div>

      <p className="hist-totals" role="status" aria-live="polite">
        {t("history.totals", {
          exp: formatSigned(totals.exp), goldIn: formatSigned(totals.goldIn), goldOut: formatNumber(totals.goldOut), points: formatSigned(totals.statPoints),
        })}
        <span className="sr-only"> · {t(totals.count < 2 ? "history.count.one" : "history.count.other", { n: totals.count })}</span>
      </p>

      {failed ? (
        <div className="empty" role="alert">
          <p className="empty__title">{t("history.error")}</p>
          <button type="button" className="button button--secondary" onClick={() => void load(filters, undefined)}>{t("common.retry")}</button>
        </div>
      ) : items.length === 0 ? (
        <div className="empty">
          <span className="empty__icon" aria-hidden="true"><History size={48} /></span>
          <p className="empty__title">{unfiltered ? t("history.empty.title") : t("history.noResult.title")}</p>
          <p className="empty__help">{unfiltered ? t("history.empty.help") : t("history.noResult.help")}</p>
          {!unfiltered ? (
            <button type="button" className="button button--secondary" onClick={() => { setFilters(DEFAULT_FILTERS); void load(DEFAULT_FILTERS, undefined); }}>
              {t("history.reset")}
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="hist-table-wrap">
            <table className="hist-table">
              <caption className="sr-only">{t("history.table")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("history.col.date")}</th>
                  <th scope="col">{t("history.col.type")}</th>
                  <th scope="col">{t("history.col.label")}</th>
                  <th scope="col">{t("history.col.area")}</th>
                  <th scope="col" className="amt">{t("history.col.exp")}</th>
                  <th scope="col" className="amt">{t("history.col.gold")}</th>
                  <th scope="col" className="amt">{t("history.col.points")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id} className="hist-row" data-reversal={row.reversalOfId ? "true" : undefined} data-reversed={row.reversed ? "true" : undefined}>
                    <td>
                      <div>{dayHeading(row.gameDay)}</div>
                      <time className="muted" dateTime={row.createdAt}>{formatTime(row.createdAt, timeZone)}</time>
                    </td>
                    <td>{sourceLabel(row)}</td>
                    <td>
                      <div className="hist-label">{row.label}</div>
                      <div>{tags(row)} {undoButton(row)}</div>
                    </td>
                    <td>{row.lifeAreaName ?? <span className="muted">{t("history.noArea")}</span>}</td>
                    <td className="amt"><Amount value={row.exp} kind="exp" /></td>
                    <td className="amt"><Amount value={row.gold} kind="gold" /></td>
                    <td className="amt"><Amount value={row.statPoints} kind="points" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="hist-mobile">
            {groups.map((group) => (
              <div key={group.day}>
                <h2 className="hist-day">{dayHeading(group.day)}</h2>
                <ul className="hist-cards">
                  {group.items.map((row) => (
                    <li key={row.id} className="hist-card" data-reversal={row.reversalOfId ? "true" : undefined} data-reversed={row.reversed ? "true" : undefined}>
                      <p className="hist-label"><strong>{row.label}</strong></p>
                      <div className="hist-card__amounts">
                        <Amount value={row.exp} kind="exp" />
                        <Amount value={row.gold} kind="gold" />
                        <Amount value={row.statPoints} kind="points" />
                      </div>
                      <p className="hist-card__meta">
                        {sourceLabel(row)} · {row.lifeAreaName ?? t("history.noArea")} · <time dateTime={row.createdAt}>{formatTime(row.createdAt, timeZone)}</time> {tags(row)}
                      </p>
                      {undoable.has(row.id) ? <div className="hist-card__actions">{undoButton(row)}</div> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}

      {cursor && !failed ? (
        <button type="button" className="button button--secondary load-more" disabled={busy} onClick={() => void load(filters, cursor)}>
          {t("history.loadMore")}
        </button>
      ) : null}
    </section>
  );
}
