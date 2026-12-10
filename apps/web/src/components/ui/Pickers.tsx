"use client";

import { useId } from "react";
import { t } from "@/i18n/fr";
import { AREA_COLORS, HEX_COLOR } from "@/lib/game-ui";
import { AREA_ICONS, AREA_ICON_KEYS } from "./AreaIcon";

/** 8 presets + a hex field. */
export function ColorPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const hexId = useId();
  return (
    <div className="picker">
      <div role="radiogroup" aria-label={t("form.color")} className="picker__swatches">
        {AREA_COLORS.map((color) => (
          <button
            key={color.value}
            type="button"
            role="radio"
            aria-checked={value.toLowerCase() === color.value.toLowerCase()}
            aria-label={t(`color.${color.name}`)}
            className="swatch"
            style={{ background: color.value }}
            onClick={() => onChange(color.value)}
          />
        ))}
      </div>
      <label htmlFor={hexId} className="picker__hex-label">{t("form.colorHex")}</label>
      <input
        id={hexId}
        value={value}
        maxLength={7}
        spellCheck={false}
        autoCapitalize="off"
        aria-invalid={!HEX_COLOR.test(value)}
        onChange={(event) => onChange(event.target.value)}
        className="picker__hex"
      />
    </div>
  );
}

export function IconPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div role="radiogroup" aria-label={t("form.icon")} className="picker__icons">
      {AREA_ICON_KEYS.map((key) => {
        const Icon = AREA_ICONS[key];
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={value === key}
            aria-label={t(`icon.${key}` as Parameters<typeof t>[0])}
            className="icon-choice"
            onClick={() => onChange(key)}
          >
            <Icon size={20} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
