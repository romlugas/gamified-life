"use client";

import { Check } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { runAction } from "@/client/run-action";
import { toastStore } from "@/client/toast-store";
import { t } from "@/i18n/fr";
import { parseAmount } from "@/lib/game-ui";
import { rowsToRanks, validateRankRows, type RankRow } from "@/lib/settings-ui";
import { THEMES, type Theme } from "@/lib/themes";
import { updateAvatarAction } from "@/server/actions/player";
import { resetRanksAction, updateRanksAction, updateSettingsAction } from "@/server/actions/settings";
import type { AvatarDto } from "@/server/services/player";
import type { SettingsDto } from "@/server/services/settings";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Modal } from "../ui/Modal";
import { AvatarFigure } from "../avatar/AvatarFigure";
import { CharacterPicker } from "../avatar/CharacterPicker";
import { appearanceForTier, AVATAR_STYLES, type AvatarStyle, type Character } from "@/lib/illustrations";

type Mode = "auto" | "on" | "off";

function notify(title: string) {
  toastStore.push({ tone: "success", icon: "sparkles", title, durationMs: 2500 });
}

function toRows(ranks: SettingsDto["ranks"]): RankRow[] {
  return ranks.map((rank) => ({ tier: rank.tier, name: rank.name, minLevel: String(rank.minLevel) }));
}

/** Paramètres: theme, motion, avatar, ranks, read-only engine rules and account (screens.md section 12). */
export function SettingsView({
  settings, avatar, username, currentTier, rankName, logout,
}: {
  settings: SettingsDto; avatar: AvatarDto; username: string; currentTier: number; rankName: string; logout: ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>(settings.theme);
  const [reducedMotion, setReducedMotion] = useState<Mode>(settings.reducedMotion);
  const [confirmUpgrade, setConfirmUpgrade] = useState(settings.confirmStatUpgrade);

  /** Applies at once (optimistic), saves, and goes back when the server refuses. */
  async function save<K extends "theme" | "reducedMotion" | "confirmStatUpgrade">(
    key: K,
    value: SettingsDto[K],
    apply: (value: SettingsDto[K]) => void,
    previous: SettingsDto[K],
  ) {
    apply(value);
    const result = await runAction(updateSettingsAction, { [key]: value });
    if (!result.ok) apply(previous);
  }

  function pickTheme(next: Theme) {
    const previous = theme;
    void save("theme", next, (value) => {
      setTheme(value);
      document.documentElement.dataset.theme = value;
    }, previous);
  }

  function pickMotion(next: Mode) {
    const previous = reducedMotion;
    void save("reducedMotion", next, (value) => {
      setReducedMotion(value);
      document.documentElement.dataset.reducedMotion = value;
    }, previous);
  }

  const engine = settings.engine;
  const difficulty = Object.entries(engine.actionDifficultyPct).map(([key, pct]) => `${t(`difficulty.${key}` as Parameters<typeof t>[0])} ×${pct / 100}`.replace(".", ",")).join(", ");

  return (
    <section className="page">
      <h1 className="page__title">{t("settings.title")}</h1>
      <div className="settings">
        <nav className="settings__nav" aria-label={t("settings.sections")}>
          <a href="#appearance">{t("settings.appearance")}</a>
          <a href="#avatar">{t("settings.avatar")}</a>
          <a href="#ranks">{t("settings.ranks")}</a>
          <a href="#engine">{t("settings.engine")}</a>
          <a href="#account">{t("settings.account")}</a>
        </nav>
        <div className="settings__body">
          <section className="settings__section" id="appearance" aria-labelledby="appearance-title">
            <h2 id="appearance-title">{t("settings.appearance")}</h2>
            <fieldset className="theme-grid">
              <legend className="sr-only">{t("settings.theme")}</legend>
              {THEMES.map((value) => (
                <label key={value} className="theme-card" data-theme={value}>
                  <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => pickTheme(value)} />
                  <span className="theme-card__sample" aria-hidden="true"><span /><span /></span>
                  <span className="theme-card__name">
                    {t(`settings.theme.${value}` as Parameters<typeof t>[0])}
                    {theme === value ? <Check size={18} aria-hidden="true" /> : null}
                  </span>
                </label>
              ))}
            </fieldset>
            <fieldset className="radio-list">
              <legend>{t("settings.reducedMotion")}</legend>
              {(["auto", "on", "off"] as const).map((value) => (
                <label key={value} className="radio">
                  <input type="radio" name="reducedMotion" checked={reducedMotion === value} onChange={() => pickMotion(value)} />
                  <span>{t(`settings.reducedMotion.${value}` as Parameters<typeof t>[0])}</span>
                </label>
              ))}
            </fieldset>
            <label className="check">
              <input type="checkbox" checked={confirmUpgrade} onChange={(e) => void save("confirmStatUpgrade", e.target.checked, setConfirmUpgrade, confirmUpgrade)} />
              <span>{t("settings.confirmUpgrade")}</span>
            </label>
          </section>

          <AvatarSection avatar={avatar} character={settings.avatarCharacter} avatarStyle={settings.avatarStyle} tier={currentTier} rankName={rankName} />
          <RanksSection ranks={settings.ranks} currentTier={currentTier} />

          <section className="settings__section" id="engine" aria-labelledby="engine-title">
            <h2 id="engine-title">{t("settings.engine")}</h2>
            <p className="muted">{t("settings.engine.help")}</p>
            <ul className="engine-list">
              <li>{t("settings.engine.playerCurve", { base: engine.playerCurve.base, exponent: engine.playerCurve.exponent })}</li>
              <li>{t("settings.engine.areaCurve", { base: engine.areaCurve.base, exponent: engine.areaCurve.exponent })}</li>
              <li>{t("settings.engine.goldPerExp", { pct: engine.goldPerExpPct })}</li>
              <li>{t("settings.engine.habitStreak", { step: engine.habitStreak.stepPct, max: engine.habitStreak.stepPct * engine.habitStreak.maxSteps })}</li>
              <li>{t("settings.engine.loginStreak", { step: engine.loginStreak.stepPct, max: engine.loginStreak.stepPct * engine.loginStreak.maxSteps })}</li>
              <li>{t("settings.engine.statUpgrade", { base: engine.statUpgrade.baseCost, every: engine.statUpgrade.levelsPerStep, max: engine.statUpgrade.maxLevel })}</li>
              <li>{t("settings.engine.difficulty", { list: difficulty })}</li>
            </ul>
            {Object.keys(settings.engineOverrides).length > 0 ? <p className="muted">{t("settings.engine.customized")}</p> : null}
          </section>

          <section className="settings__section" id="account" aria-labelledby="account-title">
            <h2 id="account-title">{t("settings.account")}</h2>
            <div className="account-lines">
              <p>{t("settings.account.user", { name: username })}</p>
              <p>{t("settings.account.zone", { zone: settings.clock.timeZone })} · {t("settings.account.day", { hour: settings.clock.dayStartHour })}</p>
              <p className="muted">{t("settings.account.env")}</p>
            </div>
            {logout}
          </section>
        </div>
      </div>
    </section>
  );
}

/** « Style des avatars »: native radios, saved at once like the theme, previews of the player's own character. */
function AvatarStyleSettings({ character, tier, saved }: { character: Character | null; tier: number; saved: AvatarStyle }) {
  const [style, setStyle] = useState<AvatarStyle>(saved);
  const name = useId();

  async function pick(next: AvatarStyle) {
    const previous = style;
    const apply = (value: AvatarStyle) => {
      setStyle(value);
      document.documentElement.dataset.avatarStyle = value;
    };
    apply(next);
    const result = await runAction(updateSettingsAction, { avatarStyle: next });
    if (!result.ok) apply(previous);
  }

  return (
    <fieldset className="avatar-style" data-testid="avatar-style">
      <legend>{t("settings.avatarStyle")}</legend>
      <div className="avatar-style__options">
        {AVATAR_STYLES.map((value) => (
          <label key={value} className="avatar-style__option" data-selected={style === value ? "true" : undefined}>
            <input type="radio" name={name} value={value} checked={style === value} onChange={() => void pick(value)} />
            {character ? <AvatarFigure character={character} tier={tier} size="road" decorative styleOverride={value} /> : null}
            <span className="avatar-style__name">
              {t(`settings.avatarStyle.${value}` as Parameters<typeof t>[0])}
              {style === value ? <Check size={18} aria-hidden="true" /> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function AvatarSection({ avatar, character, avatarStyle, tier, rankName }: { avatar: AvatarDto; character: Character | null; avatarStyle: AvatarStyle; tier: number; rankName: string }) {
  const [name, setName] = useState(avatar.name);
  const [loginExp, setLoginExp] = useState(String(avatar.loginExp));
  const [baseGold, setBaseGold] = useState(String(avatar.baseGold));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const exp = parseAmount(loginExp, 100_000);
    const gold = parseAmount(baseGold, 100_000);
    const next: Record<string, string> = {};
    if (!name.trim() || name.trim().length > 60) next.name = t("settings.avatar.error.name");
    if (exp === null) next.loginExp = t("form.error.amount");
    if (gold === null) next.baseGold = t("form.error.amount");
    setErrors(next);
    if (Object.keys(next).length > 0 || exp === null || gold === null) return;
    setBusy(true);
    const result = await runAction(updateAvatarAction, {
      // The 1.0 colour fields stay in the database but are hidden: illustrations cannot use them.
      name: name.trim(), loginExp: exp, baseGold: gold,
    });
    setBusy(false);
    if (result.ok) notify(t("settings.avatar.saved"));
    else if (result.error.fieldErrors) {
      setErrors(Object.fromEntries(Object.keys(result.error.fieldErrors).map((key) => [key, t("form.error.invalid")])));
    }
  }

  return (
    <section className="settings__section" id="avatar" aria-labelledby="avatar-title">
      <h2 id="avatar-title">{t("settings.avatar")}</h2>
      <CharacterSettings character={character} tier={tier} rankName={rankName} />
      <AvatarStyleSettings character={character} tier={tier} saved={avatarStyle} />
      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="avatar-name">{t("settings.avatar.name")}</label>
          <input id="avatar-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "avatar-name-err" : undefined} />
          {errors.name ? <p className="field__error" id="avatar-name-err">{errors.name}</p> : null}
        </div>
        <div className="avatar-grid avatar-grid--amounts">
          <div className="field">
            <label htmlFor="avatar-exp">{t("settings.avatar.loginExp")}</label>
            <input id="avatar-exp" inputMode="numeric" value={loginExp} onChange={(e) => setLoginExp(e.target.value)}
              aria-invalid={Boolean(errors.loginExp)} aria-describedby={errors.loginExp ? "avatar-exp-err" : undefined} />
            {errors.loginExp ? <p className="field__error" id="avatar-exp-err">{errors.loginExp}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="avatar-gold">{t("settings.avatar.baseGold")}</label>
            <input id="avatar-gold" inputMode="numeric" value={baseGold} onChange={(e) => setBaseGold(e.target.value)}
              aria-invalid={Boolean(errors.baseGold)} aria-describedby={errors.baseGold ? "avatar-gold-err" : undefined} />
            {errors.baseGold ? <p className="field__error" id="avatar-gold-err">{errors.baseGold}</p> : null}
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="button button--primary" disabled={busy}>{t("common.save")}</button>
        </div>
      </form>
    </section>
  );
}

function RanksSection({ ranks, currentTier }: { ranks: SettingsDto["ranks"]; currentTier: number }) {
  const [rows, setRows] = useState<RankRow[]>(() => toRows(ranks));
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const localErrors = validateRankRows(rows);

  function update(tier: number, patch: Partial<RankRow>) {
    setServerErrors({});
    setRows((current) => current.map((row) => (row.tier === tier ? { ...row, ...patch } : row)));
  }

  function levelError(tier: number): string | undefined {
    const server = serverErrors[`ranks.${tier}.minLevel`];
    if (server) return server;
    const local = localErrors[tier]?.minLevel;
    if (!local) return undefined;
    return local === "invalid" ? t("settings.ranks.error.invalid") : t("settings.ranks.error.above", { n: local.above });
  }

  function nameError(tier: number): string | undefined {
    const local = localErrors[tier]?.name;
    if (!local) return undefined;
    return local === "required" ? t("form.error.required") : t("settings.ranks.error.tooLong");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (Object.keys(localErrors).length > 0) return;
    setBusy(true);
    const result = await runAction(updateRanksAction, rowsToRanks(rows));
    setBusy(false);
    if (result.ok) {
      setRows(toRows(result.data.ranks));
      notify(t("settings.ranks.saved"));
    } else if (result.error.fieldErrors) {
      setServerErrors(Object.fromEntries(Object.entries(result.error.fieldErrors).map(([key, messages]) => [key, messages[0] ?? t("form.error.invalid")])));
    }
  }

  async function reset() {
    setBusy(true);
    const result = await runAction(resetRanksAction, undefined);
    setBusy(false);
    setConfirmReset(false);
    if (result.ok) {
      setServerErrors({});
      setRows(toRows(result.data.ranks));
      notify(t("settings.ranks.saved"));
    }
  }

  const global = serverErrors.ranks;

  return (
    <section className="settings__section" id="ranks" aria-labelledby="ranks-title">
      <div className="section-head">
        <h2 id="ranks-title">{t("settings.ranks")}</h2>
        <button type="button" className="link-button" onClick={() => setConfirmReset(true)}>{t("settings.ranks.reset")}</button>
      </div>
      <form className="form" onSubmit={submit} noValidate>
        <ul className="rank-table">
          {rows.map((row) => {
            const levelErr = levelError(row.tier);
            const nameErr = nameError(row.tier);
            const current = row.tier === currentTier;
            return (
              <li key={row.tier} className="rank-row" data-current={current ? "true" : undefined}>
                <span className="rank-row__tier">
                  <span className="sr-only">{t("settings.ranks.tier")} </span>{row.tier}
                  {current ? <span className="chip">{t("settings.ranks.current")}</span> : null}
                </span>
                <div className="field">
                  <label htmlFor={`rank-name-${row.tier}`}>{t("settings.ranks.name")}</label>
                  <input id={`rank-name-${row.tier}`} value={row.name} maxLength={60} onChange={(e) => update(row.tier, { name: e.target.value })}
                    aria-invalid={Boolean(nameErr)} aria-describedby={nameErr ? `rank-name-${row.tier}-err` : undefined} />
                  {nameErr ? <p className="field__error" id={`rank-name-${row.tier}-err`}>{nameErr}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor={`rank-level-${row.tier}`}>{t("settings.ranks.minLevel")}</label>
                  {row.tier === 1 ? (
                    <p className="rank-row__fixed" id={`rank-level-${row.tier}`}>{t("settings.ranks.fixed")}</p>
                  ) : (
                    <input id={`rank-level-${row.tier}`} inputMode="numeric" value={row.minLevel} onChange={(e) => update(row.tier, { minLevel: e.target.value })}
                      aria-invalid={Boolean(levelErr)} aria-describedby={levelErr ? `rank-level-${row.tier}-err` : undefined} />
                  )}
                  {levelErr ? <p className="field__error" id={`rank-level-${row.tier}-err`}>{levelErr}</p> : null}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="muted">{t("settings.ranks.help")}</p>
        {global ? <p className="field__error" role="alert">{global}</p> : null}
        <div className="form-actions">
          <button type="submit" className="button button--primary" disabled={busy || Object.keys(localErrors).length > 0}>
            {t("settings.ranks.save")}
          </button>
        </div>
      </form>
      <ConfirmDialog
        open={confirmReset}
        title={t("settings.ranks.resetTitle")}
        message={t("settings.ranks.resetMessage")}
        confirmLabel={t("settings.ranks.reset")}
        busy={busy}
        onConfirm={() => void reset()}
        onCancel={() => setConfirmReset(false)}
      />
    </section>
  );
}

/** Current character, and the dialog that changes it (rpg-screens.md section 7). Level, rank, EXP and Gold are untouched. */
function CharacterSettings({ character: saved, tier, rankName }: { character: Character | null; tier: number; rankName: string }) {
  const [current, setCurrent] = useState<Character | null>(saved);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Character | null>(saved);
  const [busy, setBusy] = useState(false);
  const labelId = useId();
  const appearance = appearanceForTier(tier);

  function show() {
    setChoice(current);
    setOpen(true);
  }

  async function confirm() {
    if (!choice || choice === current) return;
    setBusy(true);
    const result = await runAction(updateSettingsAction, { avatarCharacter: choice });
    setBusy(false);
    if (!result.ok) return;
    setCurrent(choice);
    setOpen(false);
    notify(t("settings.character.saved"));
  }

  const changed = choice !== null && choice !== current;
  return (
    <div className="character-settings">
      {current ? <AvatarFigure character={current} tier={tier} size="portrait" decorative /> : null}
      <div className="character-settings__text">
        <p className="character-settings__name">
          {current ? t("settings.character.summary", { rank: rankName }) : t("settings.character.pick")}
        </p>
        <p className="muted">{t("settings.character.help")}</p>
        <button type="button" className="button button--secondary" aria-haspopup="dialog" onClick={show}>
          {t("settings.character.change")}
        </button>
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("settings.character.dialogTitle")}
        footer={
          <>
            <button type="button" className="button button--secondary" onClick={() => setOpen(false)}>{t("common.cancel")}</button>
            <button type="button" className="button button--primary" disabled={!changed || busy} onClick={() => void confirm()}>
              {choice ? t("settings.character.confirm") : t("settings.character.pick")}
            </button>
          </>
        }
      >
        <p id={labelId}>{t("settings.character.dialogHelp")}</p>
        <CharacterPicker value={choice} onChange={setChoice} appearance={appearance} current={current} labelledBy={labelId} compact />
      </Modal>
    </div>
  );
}
