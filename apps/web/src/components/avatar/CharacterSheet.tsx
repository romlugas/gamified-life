import { Diamond, Flame, Coins, Lock, Shield, Star } from "lucide-react";
import Link from "next/link";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { APPEARANCES, CHARACTER_NAMES, appearanceForTier, firstTierOf, type Character } from "@/lib/illustrations";
import { levelProgress } from "@/lib/shop-ui";
import type { PlayerDto } from "@/server/services/player";
import type { RankDto } from "@/server/services/settings";
import type { StatAttributeDto } from "@/server/services/stats";
import { Bar } from "../ui/Bar";
import { AvatarFigure, SceneImage } from "./AvatarFigure";

/** Fiche de personnage (rpg-screens.md section 5): reads existing data only, nothing is spent here. */
export function CharacterSheet({
  character, player, ranks, gold, streak, statPoints, attributes, maxLevel, areas,
}: {
  character: Character;
  player: PlayerDto;
  ranks: RankDto[];
  gold: number;
  streak: number;
  statPoints: number;
  attributes: StatAttributeDto[];
  maxLevel: number;
  areas: { id: string; name: string; level: number; color: string }[];
}) {
  const currentLook = APPEARANCES.indexOf(appearanceForTier(player.rank.tier));
  const rankAt = (tier: number) => ranks.find((r) => r.tier === tier);

  return (
    <section className="page character-sheet">
      <div className="page__head">
        <h1 className="page__title">{t("sheet.title")}</h1>
        <Link href="/settings#avatar" className="link-button">{t("sheet.change")}</Link>
      </div>

      <div className="character-sheet__top">
        <div className="character-sheet__stage">
          <SceneImage scene="hub" className="character-sheet__scene" />
          <AvatarFigure character={character} tier={player.rank.tier} rankName={player.rank.name} size="sheet" />
        </div>

        <div className="character-sheet__info">
          <h2 className="character-sheet__name">{CHARACTER_NAMES[character]}</h2>
          <p className="character-sheet__rank">
            <Shield size={18} aria-hidden="true" />
            {t("sheet.rank", { rank: player.rank.name, tier: player.rank.tier, total: ranks.length || player.rank.tier, level: player.level })}
          </p>
          <Bar progress={player.progress} label={t("sheet.expLabel", { level: player.level + 1 })} />
          <p className="num">
            {Number.isFinite(player.expForNext) && player.expForNext > 0
              ? t("sheet.exp", { current: formatNumber(player.expIntoLevel), needed: formatNumber(player.expForNext) })
              : t("sheet.expMax", { current: formatNumber(player.expIntoLevel) })}
          </p>
          <p className="character-sheet__totals num">
            <span>{t("sheet.totals", { exp: formatNumber(player.totalExp) })}</span>
            <span><Coins size={16} aria-hidden="true" /> {t("sheet.gold", { amount: formatNumber(gold) })}</span>
            <span><Flame size={16} aria-hidden="true" /> {t(streak === 1 ? "sheet.streak.one" : "sheet.streak", { n: streak })}</span>
          </p>

          <div className="section-head">
            <h2 className="character-sheet__h">{t("sheet.attributes")}</h2>
            {statPoints > 0 ? <span className="chip"><Diamond size={12} aria-hidden="true" /> {t("sheet.points", { n: statPoints })}</span> : null}
          </div>
          {attributes.length === 0 ? (
            <p className="muted">{t("sheet.attributes.empty")}</p>
          ) : (
            <ul className="character-sheet__attrs">
              {attributes.map((a) => (
                <li key={a.id}>
                  <span className="character-sheet__attr-name">{a.name}</span>
                  <span className="num">{t("sheet.attributeLevel", { level: a.level })}</span>
                  <Bar progress={levelProgress(a.level, maxLevel)} color={a.color} label={`${a.name}, ${t("sheet.attributeLevel", { level: a.level })}`} />
                </li>
              ))}
            </ul>
          )}
          <Link href="/stats" className="link-button">{t("sheet.upgrade")}</Link>

          <h2 className="character-sheet__h">{t("sheet.areas")}</h2>
          {areas.length === 0 ? (
            <p className="muted">{t("sheet.areas.empty")}</p>
          ) : (
            <ul className="character-sheet__areas">
              {areas.map((a) => (
                <li key={a.id}>
                  <span className="dot" style={{ background: a.color }} aria-hidden="true" />
                  {t("sheet.areaLevel", { name: a.name, level: a.level })}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section aria-labelledby="road-title" className="character-sheet__road">
        <h2 id="road-title" className="character-sheet__h">{t("sheet.road")}</h2>
        <ul className="road">
          {APPEARANCES.map((appearance, index) => {
            const firstTier = firstTierOf(appearance);
            const unlockRank = rankAt(firstTier);
            const unlockLevel = unlockRank?.minLevel ?? 1;
            const names = [rankAt(firstTier)?.name, rankAt(firstTier + 1)?.name].filter(Boolean).join(" – ");
            const unlocked = index <= currentLook;
            const isCurrent = index === currentLook;
            const final = appearance === "e" && unlocked;
            return (
              <li key={appearance} className="road__card" data-current={isCurrent ? "true" : undefined} data-locked={unlocked ? undefined : "true"}>
                <AvatarFigure character={character} appearance={appearance} size="road" lazy decorative silhouette={!unlocked} />
                <p className="road__names">
                  {unlocked ? null : <Lock size={14} aria-hidden="true" />}
                  {isCurrent ? <Star size={14} aria-hidden="true" /> : null}
                  {names}
                </p>
                <p className="muted num">{t("sheet.road.unlockLevel", { level: unlockLevel })}</p>
                {final ? <p className="road__flag">{t("sheet.road.final")}</p> : isCurrent ? <p className="road__flag">{t("sheet.road.current")}</p> : null}
                <span className="sr-only">
                  {unlocked
                    ? t("sheet.road.unlocked", { rank: unlockRank?.name ?? names, level: unlockLevel })
                    : t("sheet.road.locked", { rank: unlockRank?.name ?? names, level: unlockLevel })}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </section>
  );
}
