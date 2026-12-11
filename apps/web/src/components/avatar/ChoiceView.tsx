"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { runAction } from "@/client/run-action";
import { toastStore } from "@/client/toast-store";
import { t } from "@/i18n/fr";
import { CHARACTER_NAMES, appearanceForTier, type Character } from "@/lib/illustrations";
import { updateSettingsAction } from "@/server/actions/settings";
import { SceneImage } from "./AvatarFigure";
import { CharacterPicker } from "./CharacterPicker";

/** « Choisissez votre personnage » (rpg-screens.md section 1): shown once, no skip button. */
export function ChoiceView({ level, tier, rankName }: { level: number; tier: number; rankName: string }) {
  const router = useRouter();
  const titleId = useId();
  const [choice, setChoice] = useState<Character | null>(null);
  const [busy, setBusy] = useState(false);
  // A 1.0 player upgrading (any level > 1) sees their real appearance; a new game starts at `a`.
  const upgrade = level > 1;
  const appearance = appearanceForTier(tier);

  async function submit() {
    if (!choice || busy) return;
    setBusy(true);
    const result = await runAction(updateSettingsAction, { avatarCharacter: choice });
    if (!result.ok) {
      setBusy(false);
      toastStore.push({ tone: "danger", icon: "circle-alert", title: t("choice.error"), durationMs: 5000 });
      return;
    }
    if (upgrade) {
      toastStore.push({ tone: "success", icon: "sparkles", title: t("choice.welcome", { name: CHARACTER_NAMES[choice] }), durationMs: 3500 });
    }
    router.replace("/");
    router.refresh();
  }

  const label = choice
    ? t(upgrade ? "choice.submit.upgrade" : "choice.submit.new", { name: CHARACTER_NAMES[choice] })
    : t("choice.submit.none");

  return (
    <div className="choice">
      <SceneImage scene="hub" className="choice__scene" />
      <section className="choice__panel">
        <h1 id={titleId} className="choice__title">{t(upgrade ? "choice.upgradeTitle" : "choice.title")}</h1>
        <p>{upgrade ? t("choice.upgradeIntro") : t("choice.intro")}</p>
        {upgrade ? <p className="muted">{t("choice.upgradeLook", { rank: rankName, level })}</p> : null}
      </section>
      <CharacterPicker value={choice} onChange={setChoice} appearance={appearance} labelledBy={titleId} />
      <div className="choice__actions">
        <button type="button" className="button button--primary" disabled={!choice || busy} onClick={() => void submit()}>
          {busy ? <LoaderCircle size={20} className="spin" aria-hidden="true" /> : null}
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}
