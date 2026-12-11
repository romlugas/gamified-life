"use client";

import { Check } from "lucide-react";
import { t } from "@/i18n/fr";
import { CHARACTERS, CHARACTER_NAMES, type Appearance, type Character } from "@/lib/illustrations";
import { AvatarFigure } from "./AvatarFigure";

/**
 * The four character cards as one radio group (native radios: arrows move, Espace selects).
 * Shown with the player's current appearance. `current` marks the saved character ("Actuel").
 */
export function CharacterPicker({
  value, onChange, appearance, current, labelledBy, compact = false,
}: {
  value: Character | null;
  onChange: (next: Character) => void;
  appearance: Appearance;
  current?: Character | null;
  labelledBy: string;
  /** Smaller cards for the dialog in Paramètres. */
  compact?: boolean;
}) {
  return (
    <div className="character-picker" role="radiogroup" aria-labelledby={labelledBy} data-compact={compact ? "true" : undefined}>
      {CHARACTERS.map((id) => (
        <label key={id} className="character-card" data-selected={value === id ? "true" : undefined}>
          <input type="radio" name="character" value={id} checked={value === id} onChange={() => onChange(id)} />
          <AvatarFigure character={id} appearance={appearance} size="choice" decorative />
          <span className="character-card__name">
            <span className="character-card__mark" aria-hidden="true">
              {value === id ? <Check size={14} /> : null}
            </span>
            {CHARACTER_NAMES[id]}
            {current === id ? <span className="chip">{t("character.current")}</span> : null}
          </span>
          <span className="character-card__tagline">{t(`character.${id}.tagline` as Parameters<typeof t>[0])}</span>
        </label>
      ))}
    </div>
  );
}
