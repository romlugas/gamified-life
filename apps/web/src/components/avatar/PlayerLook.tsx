"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Character } from "@/lib/illustrations";
import { AvatarFigure } from "./AvatarFigure";

/**
 * The chosen character and the current rank tier, given once by the app shell so page headers can
 * show a head or a portrait without each page loading them (rpg-screens.md section 8).
 */
export interface PlayerLookValue {
  character: Character;
  tier: number;
}

const PlayerLookContext = createContext<PlayerLookValue | null>(null);

export function PlayerLookProvider({ value, children }: { value: PlayerLookValue | null; children: ReactNode }) {
  return <PlayerLookContext.Provider value={value}>{children}</PlayerLookContext.Provider>;
}

/** The player's head (`thumb`) or 96 px portrait, decorative: the page already says who it is. Nothing before the choice. */
export function PlayerHead({ size }: { size: "thumb" | "portrait" }) {
  const look = useContext(PlayerLookContext);
  if (!look) return null;
  return <AvatarFigure character={look.character} tier={look.tier} size={size} decorative />;
}
