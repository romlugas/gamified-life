import { Coins, Flame, User } from "lucide-react";
import type { CSSProperties } from "react";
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
  const { areas, avatar, gold, login } = dashboard;
  return (
    <section className="scene" aria-label={t("dashboard.scene.label")} data-slot="scene-3d">
      <div className="scene__avatar" style={{ "--avatar-color": avatar.primaryColor } as CSSProperties}>
        <User size={40} aria-hidden="true" />
        <p>{avatar.name}</p>
        <p className="scene__counters">
          <span><Coins size={16} aria-hidden="true" /> {t("topbar.gold", { amount: formatNumber(gold) })}</span>
          <span><Flame size={16} aria-hidden="true" /> {t("dashboard.scene.streak", { n: login.streak })}</span>
        </p>
      </div>
      {areas.length > 0 ? (
        <ul className="scene__rings">
          {areas.map((area) => (
            <li key={area.id} style={{ "--bar-color": area.barColor } as CSSProperties}>
              <svg viewBox="0 0 64 64" width="64" height="64" role="img" aria-label={t("area.barLabel", { name: area.name, level: area.level, percent: Math.floor(area.progress * 100) })}>
                <circle cx="32" cy="32" r={R} className="ring__track" />
                <circle cx="32" cy="32" r={R} className="ring__fill" strokeDasharray={`${CIRC * area.progress} ${CIRC}`} transform="rotate(-90 32 32)" />
                <text x="32" y="37" textAnchor="middle" className="ring__level">{area.level}</text>
              </svg>
              <span>{area.name}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
