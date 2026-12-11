"use client";

import Link from "next/link";
import { Check, Coins, Diamond, Flame, Shield } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { t } from "@/i18n/fr";
import { formatDate, formatNumber, shortenMiddle } from "@/lib/format";
import { dayToDate, sortHabits } from "@/lib/game-ui";
import type { HabitDto } from "@/server/services/habits";
import type { DashboardDto } from "@/server/services/player";
import { HabitRow } from "../habits/HabitRow";
import { useHabitActions } from "../habits/use-habit-actions";
import { AreaIcon } from "../ui/AreaIcon";
import { Bar } from "../ui/Bar";
import { CheckIn } from "./CheckIn";
import { AvatarFigure, SceneImage } from "../avatar/AvatarFigure";
import { nextAppearanceRank, CHARACTER_NAMES, type Character } from "@/lib/illustrations";
import type { RankDto } from "@/server/services/settings";

/** Dashboard (rpg-screens.md section 2): hero band (hub scene, avatar, player card), Life Areas, today's habits. */
export function DashboardView({ dashboard, habits, character, ranks }: { dashboard: DashboardDto; habits: HabitDto[]; character: Character; ranks: RankDto[] }) {
  const { player, areas, login } = dashboard;
  const areaNames = useMemo(() => Object.fromEntries(areas.map((a) => [a.id, a.name])), [areas]);
  const habitNames = useMemo(() => Object.fromEntries(habits.map((h) => [h.id, h.name])), [habits]);
  const { busyId, execute, undo } = useHabitActions(areaNames, habitNames);
  const areaMap = new Map(areas.map((a) => [a.id, a]));
  const todays = sortHabits(habits.filter((h) => !h.archived), areas.map((a) => a.id));
  const doneCount = todays.filter((h) => h.doneCountToday > 0).length;
  const nextLook = nextAppearanceRank(player.rank.tier, ranks);
  const firstRun = areas.length === 0 && todays.length === 0;

  return (
    <section className="page dashboard">
      <div className="page__head">
        <h1 className="page__title">{t("page.dashboard.title")}</h1>
        <p className="muted">{formatDate(dayToDate(dashboard.today))}</p>
      </div>

      <section className="hero" aria-label={t("hero.label")}>
        <div className="hero__stage">
          <SceneImage scene="hub" className="hero__scene" />
          <Link href="/personnage" className="hero__avatar" aria-label={t("hero.openSheet", { name: CHARACTER_NAMES[character] })}>
            <AvatarFigure character={character} tier={player.rank.tier} size="hero" decorative />
          </Link>
        </div>
        <article className="player-card hero__card" aria-labelledby="player-name">
          <p className="player-card__name" id="player-name">{dashboard.avatar.name}</p>
          <p className="player-card__rank">
            <Shield size={18} aria-hidden="true" />
            {t("dashboard.rank", { name: player.rank.name, tier: player.rank.tier })}
          </p>
          <p className="player-card__level">{t("dashboard.level", { level: player.level })}</p>
          <Bar progress={player.progress} label={t("topbar.levelLabel", { level: player.level, percent: Math.floor(player.progress * 100) })} />
          <p className="num">{t("area.expOf", { exp: formatNumber(player.expIntoLevel), next: formatNumber(player.expForNext) })}</p>
          <p className="muted">
            {player.nextRank && player.levelsToNextRank !== null
              ? t("dashboard.nextRank", { name: player.nextRank.name, level: player.nextRank.minLevel })
              : t("dashboard.topRank")}
          </p>
          {nextLook ? <p className="muted">{t("hero.nextLook", { name: nextLook.name, level: nextLook.minLevel })}</p> : null}
          <ul className="player-card__stats">
            <li className="stat stat--gold"><Coins size={18} aria-hidden="true" /><span className="num">{t("topbar.gold", { amount: formatNumber(dashboard.gold) })}</span></li>
            <li className="stat"><Diamond size={18} aria-hidden="true" /><span className="num">{t(dashboard.statPoints < 2 ? "dashboard.statPoints.one" : "dashboard.statPoints.other", { n: dashboard.statPoints })}</span></li>
            <li className="stat stat--flame">
              <Flame size={18} aria-hidden="true" />
              <span className="num">
                {login.streak > 0
                  ? `${t(login.streak < 2 ? "topbar.streak.one" : "topbar.streak.other", { n: login.streak })}${login.bonusPct > 0 ? ` · ${t("habit.bonus", { pct: login.bonusPct })}` : ""}`
                  : t("topbar.noStreak")}
              </span>
            </li>
          </ul>
          <CheckIn login={login} />
        </article>
      </section>

      {firstRun ? (
        <section className="card" aria-labelledby="start-title">
          <h2 id="start-title" className="card__title">{t("dashboard.start.title")}</h2>
          <ol className="checklist">
            <li data-done={areas.length > 0 ? "true" : undefined}>
              <Check size={18} aria-hidden="true" />
              <Link href="/areas">{t("dashboard.start.area")}</Link>
            </li>
            <li data-done={todays.length > 0 ? "true" : undefined}>
              <Check size={18} aria-hidden="true" />
              <Link href="/habits">{t("dashboard.start.habit")}</Link>
            </li>
            <li data-done={login.claimedToday ? "true" : undefined}>
              <Check size={18} aria-hidden="true" />
              <span>{t("dashboard.start.checkin")}</span>
            </li>
          </ol>
        </section>
      ) : (
        <>
          <section aria-labelledby="areas-title">
            <div className="section-head">
              <h2 id="areas-title" className="section-title">
                {t("page.areas.title")} <span className="page__subtitle">· {t("rpg.subtitle.map")}</span>
              </h2>
              <Link href="/areas">{t("dashboard.areasMap")}</Link>
            </div>
            {areas.length === 0 ? (
              <div className="empty empty--compact">
                <p className="empty__help">{t("dashboard.areas.empty")}</p>
                <Link href="/areas" className="button button--secondary">{t("area.empty.cta")}</Link>
              </div>
            ) : (
              <ul className="area-strip">
                {areas.map((area) => (
                  <li key={area.id} className="area-tile" style={{ "--bar-color": area.barColor } as CSSProperties}>
                    <p className="area-tile__head">
                      <span className="area-card__icon"><AreaIcon name={area.icon} size={18} /></span>
                      <AreaTileName name={area.name} />
                      <span className="area-card__level">{t("area.levelShort", { level: area.level })}</span>
                    </p>
                    <Bar progress={area.progress} color={area.barColor} label={t("area.barLabel", { name: area.name, level: area.level, percent: Math.floor(area.progress * 100) })} />
                    <p className="muted num">
                      {area.expToday !== 0 ? t("dashboard.expToday", { amount: `${area.expToday > 0 ? "+" : ""}${formatNumber(area.expToday)}` }) : `${Math.floor(area.progress * 100)} %`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="today-title">
            <div className="section-head">
              <h2 id="today-title" className="section-title">{t("dashboard.habits.title")}</h2>
              {todays.length > 0 ? <p className="muted" aria-live="polite">{t("dashboard.habits.progress", { done: doneCount, total: todays.length })}</p> : null}
            </div>
            {todays.length === 0 ? (
              <div className="empty empty--compact">
                <p className="empty__help">{t("dashboard.habits.empty")}</p>
                <Link href="/habits" className="button button--secondary">{t("habit.empty.cta")}</Link>
              </div>
            ) : (
              <ul className="habit-list">
                {todays.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    area={habit.lifeAreaId ? areaMap.get(habit.lifeAreaId) : undefined}
                    busy={busyId === habit.id}
                    onExecute={() => void execute(habit.id)}
                    onUndo={() => void undo(habit.id)}
                  />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}

/** Shortened names become a keyboard-reachable disclosure that reveals the full name in place. */
/** Aligns the tile with the start of the horizontally scrolling strip (mobile); "nearest" is snapped back by scroll-snap proximity. */
function reveal(el: HTMLElement) {
  el.closest(".area-tile")?.scrollIntoView({ block: "nearest", inline: "start" });
}

function AreaTileName({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const short = shortenMiddle(name.trim(), 28);
  if (short === name.trim()) return <span className="area-card__name">{name}</span>;
  return (
    <button
      type="button"
      className="area-card__name area-card__name--toggle"
      aria-expanded={open}
      aria-label={`${short}. ${name}`}
      title={name}
      data-open={open}
      onFocus={(e) => reveal(e.currentTarget)}
      onClick={(e) => {
        const el = e.currentTarget;
        setOpen((v) => !v);
        requestAnimationFrame(() => reveal(el));
      }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      onBlur={() => setOpen(false)}
    >
      {open ? name : short}
    </button>
  );
}
