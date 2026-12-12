"use client";

import { User } from "lucide-react";
import { useCallback, useState, type CSSProperties, type ReactNode } from "react";
import { t } from "@/i18n/fr";
import {
  appearanceForTier, avatarSrc, chibiSrc, sceneSrc, CHIBI_HEAD_CROP,
  type Appearance, type AvatarStyle, type Character, type SceneName, type Universe,
} from "@/lib/illustrations";
import { useAvatarStyle, useReducedMotion, useUniverse } from "./appearance";

/** Heights are set in avatar.css (desktop and phone), the 2:3 ratio is fixed. */
export type AvatarSize = "hero" | "choice" | "sheet" | "road" | "thumb" | "portrait";

const RATIO = { width: 400, height: 600 };

/**
 * One image with the shared loading rules: invisible until loaded (then it fades in), `fallback`
 * when the file is missing. Key it by URL so a new image restarts the cycle.
 */
function LoadableImage({
  src, alt, className, width, height, lazy = false, fallback = null,
}: {
  src: string; alt: string; className: string; width?: number; height?: number; lazy?: boolean; fallback?: ReactNode;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "missing">("loading");
  // An image cached before hydration never fires onLoad: read `complete` when the node mounts.
  const ref = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) setState(node.naturalWidth > 0 ? "loaded" : "missing");
  }, []);
  if (state === "missing") return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static WebP served from /public, already sized
    <img
      ref={ref}
      className={className}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
      data-loaded={state === "loaded" ? "true" : undefined}
      onLoad={() => setState("loaded")}
      onError={() => setState("missing")}
    />
  );
}

/**
 * The character illustration, one component for every screen (rpg-screens.md section 0): 2:3 box
 * with its size set so nothing jumps, an ellipse shadow under the feet, a placeholder while it
 * loads, a silhouette when the file is missing. `rankName` gives the French alt text
 * ("Votre personnage, apparence de rang Vétéran"); `decorative` gives `alt=""` when the name and rank are
 * already written next to it. The idle breath is off under reduced motion.
 */
export function AvatarFigure({
  character, tier, appearance, rankName, size, decorative = false, lazy = false, silhouette = false, className, styleOverride,
}: {
  character: Character;
  /** Rank tier number (never the rank name). Ignored when `appearance` is given. */
  tier?: number;
  appearance?: Appearance;
  rankName?: string;
  size: AvatarSize;
  decorative?: boolean;
  lazy?: boolean;
  /** Locked appearance on the road of the character sheet: a dark silhouette, no spoiler. */
  silhouette?: boolean;
  className?: string;
  /** Forces a style whatever the setting (the previews in Paramètres show both). */
  styleOverride?: AvatarStyle;
}) {
  const universe: Universe = useUniverse();
  const reduced = useReducedMotion();
  const savedStyle = useAvatarStyle();
  const chibi = (styleOverride ?? savedStyle) === "chibi";
  const look = appearance ?? appearanceForTier(tier ?? 1);
  const src = avatarSrc(universe, character, look);
  const round = size === "thumb" || size === "portrait";
  const alt = decorative || silhouette ? "" : rankName ? t("avatar.alt", { rank: rankName }) : t("character.you");
  const painted = (
    <LoadableImage
      key={src}
      src={src}
      alt={alt}
      className="avatar-figure__img"
      width={RATIO.width}
      height={RATIO.height}
      lazy={lazy}
      fallback={
        <span className="avatar-figure__silhouette" aria-hidden="true" data-testid="avatar-missing">
          <User size={round ? 20 : 48} />
        </span>
      }
    />
  );
  return (
    <span
      className={["avatar-figure", className].filter(Boolean).join(" ")}
      data-size={size}
      data-style={chibi ? "chibi" : undefined}
      style={chibi && round ? ({ "--chibi-cx": `${CHIBI_HEAD_CROP.centerX}px`, "--chibi-cy": `${CHIBI_HEAD_CROP.centerY}px` } as CSSProperties) : undefined}
      data-idle={chibi || reduced || silhouette || round || size === "road" ? undefined : "true"}
      data-silhouette={silhouette ? "true" : undefined}
    >
      <span className="avatar-figure__shadow" aria-hidden="true" />
      {chibi ? (
        // Per image: chibi sprite, then the painted avatar of the same character, then the silhouette (ADR 0004 D8).
        <LoadableImage
          key={chibiSrc(universe, character, look)}
          src={chibiSrc(universe, character, look)}
          alt={alt}
          className="avatar-figure__img avatar-figure__img--chibi"
          width={64}
          height={96}
          lazy={lazy}
          fallback={painted}
        />
      ) : (
        painted
      )}
    </span>
  );
}

/** A scene band background: decorative (`alt=""`), with a gradient to the page colour in CSS. */
export function SceneImage({ scene, className }: { scene: SceneName; className?: string }) {
  const universe = useUniverse();
  const src = sceneSrc(universe, scene);
  return (
    <span className={["scene-band", className].filter(Boolean).join(" ")} aria-hidden="true">
      <SceneInner key={src} src={src} />
    </span>
  );
}

function SceneInner({ src }: { src: string }) {
  return <LoadableImage src={src} alt="" className="scene-band__img" />;
}
