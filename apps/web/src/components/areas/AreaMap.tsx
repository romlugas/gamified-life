"use client";

import { Sparkles } from "lucide-react";
import type { CSSProperties } from "react";
import { t } from "@/i18n/fr";
import { formatNumber, shortenMiddle } from "@/lib/format";
import { labelAlign, placeAreas } from "@/lib/map-anchors";
import { useNarrow } from "@/lib/view-pref";
import type { AreaDto } from "@/server/services/areas";
import { SceneImage } from "../avatar/AvatarFigure";
import { AreaIcon } from "../ui/AreaIcon";

const R = 20;
const CIRC = 2 * Math.PI * R;

/**
 * The map (rpg-screens.md section 3): the `map` scene with one pin per active area, on the measured
 * anchors. Text is on `surface` labels, never on the painting. On a phone the pins are numbered dots
 * (decorative): the list under the map is the control.
 */
export function AreaMap({ areas, expToday, onOpen }: { areas: AreaDto[]; expToday: Record<string, number>; onOpen: (area: AreaDto) => void }) {
  const narrow = useNarrow();
  const { placed } = placeAreas(areas);
  return (
    <div className="area-map" role="group" aria-label={t("map.label")} data-empty={placed.length === 0 ? "true" : undefined}>
      <SceneImage scene="map" className="area-map__scene" />
      {placed.map(({ area, number, anchor }) => {
        const style = { left: `${anchor.x}%`, top: `${anchor.y}%`, "--bar-color": area.barColor } as CSSProperties;
        const percent = Math.floor(area.progress * 100);
        const visibleLabel = t("map.pinLabel", { name: shortenMiddle(area.name, 34), level: area.level });
        const today = expToday[area.id] ?? 0;
        if (narrow) {
          return <span key={area.id} className="area-pin area-pin--dot" style={style} aria-hidden="true">{number}</span>;
        }
        return (
          <button
            key={area.id}
            type="button"
            className="area-pin"
            style={style}
            data-align={labelAlign(anchor.x)}
            data-valign={anchor.y > 55 ? "up" : undefined}
            aria-haspopup="dialog"
            aria-label={t("map.open", { label: visibleLabel, name: area.name, percent })}
            onClick={() => onOpen(area)}
          >
            <span className="area-pin__disc">
              <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                <circle cx="24" cy="24" r={R} className="area-pin__track" />
                <circle cx="24" cy="24" r={R} className="area-pin__fill" strokeDasharray={`${CIRC * area.progress} ${CIRC}`} transform="rotate(-90 24 24)" />
              </svg>
              <AreaIcon name={area.icon} size={20} />
              {today > 0 ? <Sparkles className="area-pin__spark" size={14} aria-hidden="true" /> : null}
            </span>
            <span className="area-pin__label">{visibleLabel}</span>
            <span className="area-pin__pop" aria-hidden="true">
              <strong className="area-pin__pop-name">{area.name}</strong>
              {t("area.expOf", { exp: formatNumber(area.expIntoLevel), next: formatNumber(area.expForNext) })}
              {today > 0 ? ` · ${t("map.today", { amount: `+${formatNumber(today)}` })}` : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}
