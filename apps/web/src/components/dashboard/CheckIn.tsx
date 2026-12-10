"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import { claimDailyLoginAction } from "@/server/actions/player";
import type { LoginDto } from "@/server/services/player";

/** Daily check-in: primary with the preview of the reward, disabled and readable once claimed. */
export function CheckIn({ login }: { login: LoginDto }) {
  const [busy, setBusy] = useState(false);
  if (login.claimedToday) {
    return (
      <button type="button" className="button button--secondary checkin" disabled>
        <Check size={20} aria-hidden="true" />
        <span>{t("dashboard.checkin.claimed")}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      className="button button--primary checkin"
      disabled={busy}
      aria-busy={busy}
      onClick={async () => {
        setBusy(true);
        await runAction(claimDailyLoginAction, undefined);
        setBusy(false);
      }}
    >
      {busy ? <LoaderCircle size={20} className="spin" aria-hidden="true" /> : null}
      <span>
        {t("dashboard.checkin.available", {
          exp: formatNumber(login.reward.exp),
          gold: formatNumber(login.reward.gold),
        })}
      </span>
    </button>
  );
}
