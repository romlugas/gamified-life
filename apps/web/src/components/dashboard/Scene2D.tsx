"use client";

import { Coins, Flame, User } from "lucide-react";
import { useCallback, useState, type CSSProperties } from "react";
import { flameHeight, flameMaxed, type SceneEffect } from "@/components/three/effects";
import { useSceneEffects } from "@/components/three/use-scene-effects";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import type { DashboardDto } from "@/server/services/player";

const R = 26;
const CIRC = 2 * Math.PI * R;

/**
 * M3 SLOT: the 3D scene replaces this component (it renders the same data). Until then this is
 * the 2D fallback of screens.md section 2: avatar in the centre, one ring gauge per Life Area.
 */
export function Scene2D({ dashboard }: { dashboard: DashboardDto }) {
  return <Scene2DView dashboard={dashboard} fx={useFx()} />;
}

/** Pure rendering of the 2D scene for a given effect state (testable without a DOM). */
export function Scene2DView({ dashboard, fx }: { dashboard: DashboardDto; fx: Fx }) {
  const { areas, avatar, gold, login } = dashboard;
  const flameStep = flameHeight(login.streak) === 0 ? 0 : flameMaxed(login.streak) ? 4 : flameHeight(login.streak) >= 0.7 ? 3 : flameHeight(login.streak) >= 0.45 ? 2 : 1;
  return (
    <section className="scene" aria-label={t("dashboard.scene.label")} data-slot="scene-3d">
      <div className="scene__avatar" data-fx={fx.player ? "level-up" : undefined} data-rank-fx={fx.rank ? "" : undefined} key={`p${fx.player}-${fx.rank}`} style={{ "--avatar-color": avatar.primaryColor } as CSSProperties}>
        <User size={40} aria-hidden="true" />
        <p>{avatar.name}</p>
        <p className="scene__counters">
          <span className="scene__gold" key={`g${fx.gold?.key ?? 0}`} data-fx={fx.gold ? "gold" : undefined}>
            <Coins size={16} aria-hidden="true" /> {t("topbar.gold", { amount: formatNumber(gold) })}
            {fx.gold ? <span className="fx-float" aria-hidden="true">+{formatNumber(fx.gold.amount)}</span> : null}
          </span>
          <span className="scene__streak" data-flame={flameStep} key={`s${fx.streak?.key ?? 0}`} data-fx={fx.streak?.mode}>
            <Flame size={16} aria-hidden="true" /> {t("dashboard.scene.streak", { n: login.streak })}
          </span>
        </p>
      </div>
      {areas.length > 0 ? (
        <ul className="scene__rings">
          {areas.map((area) => (
            <li key={`${area.id}-${fx.areas[area.id]?.key ?? 0}`} data-fx={fx.areas[area.id]?.mode} style={{ "--bar-color": area.barColor } as CSSProperties}>
              <svg viewBox="0 0 64 64" width="64" height="64" role="img" aria-label={t("area.barLabel", { name: area.name, level: area.level, percent: Math.floor(area.progress * 100) })}>
                <circle cx="32" cy="32" r={R} className="ring__track" />
                <circle cx="32" cy="32" r={R} className="ring__fill" strokeDasharray={`${CIRC * area.progress} ${CIRC}`} transform="rotate(-90 32 32)" />
                <text x="32" y="37" textAnchor="middle" className="ring__level">{area.level}</text>
              </svg>
              <span>{area.name}</span>
              {fx.areas[area.id]?.amount ? <span className="fx-float" aria-hidden="true">+{formatNumber(fx.areas[area.id]!.amount!)}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export interface Fx {
  player: number;
  rank: number;
  gold: { key: number; amount: number } | null;
  streak: { key: number; mode: "flare" | "lost" } | null;
  areas: Record<string, { key: number; mode: "exp" | "level-up"; amount?: number }>;
}

export const NO_FX: Fx = { player: 0, rank: 0, gold: null, streak: null, areas: {} };

/** Folds planned effects into the 2D effect state. The `key` restarts the CSS animation on each new effect. */
export function applyFx(prev: Fx, effects: readonly SceneEffect[], stamp: number): Fx {
  const next: Fx = { ...prev, areas: { ...prev.areas } };
  for (const e of effects) {
    if (e.kind === "player-level-up") next.player = stamp;
    else if (e.kind === "rank-up") next.rank = stamp;
    else if (e.kind === "gold") next.gold = { key: stamp, amount: e.amount };
    else if (e.kind === "streak-flare") next.streak = { key: stamp, mode: "flare" };
    else if (e.kind === "streak-lost") next.streak = { key: stamp, mode: "lost" };
    else if (e.kind === "area-level-up") next.areas[e.areaId] = { key: stamp, mode: "level-up" };
    else if (e.kind === "exp" && e.areaId && next.areas[e.areaId]?.mode !== "level-up") next.areas[e.areaId] = { key: stamp, mode: "exp", amount: e.amount };
  }
  return next;
}

function useFx(): Fx {
  const [fx, setFx] = useState<Fx>(NO_FX);
  const apply = useCallback((effects: SceneEffect[]) => setFx((prev) => applyFx(prev, effects, Date.now())), []);
  useSceneEffects(apply);
  return fx;
}
