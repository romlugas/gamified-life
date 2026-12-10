import type { Reward } from "@gamified-life/engine";
import type { ServiceErrorCode } from "./errors";

/**
 * User-facing French strings written by the server: error messages and the text of notifications
 * (a notification is stored as text, so it cannot be translated at display time). The UI's own
 * strings live in `src/i18n/fr.ts` (ADR 0001, D10); this module is the server-side counterpart.
 */

export const ERROR_MESSAGES: Record<ServiceErrorCode, string> = {
  VALIDATION: "Les données saisies sont invalides.",
  NOT_FOUND: "Élément introuvable.",
  NOT_SET_UP: "Le joueur n'est pas encore initialisé.",
  HAS_HISTORY: "Cet élément a un historique : archive-le plutôt que de le supprimer.",
  NOTHING_TO_UNDO: "Il n'y a rien à annuler aujourd'hui.",
  NOT_COMPLETED: "Cet élément n'est pas terminé.",
  ALREADY_REVERSED: "Cette opération a déjà été annulée.",
  INTERNAL: "Une erreur inattendue est survenue.",
  ALREADY_DONE_TODAY: "Cette habitude est déjà faite aujourd'hui.",
  ARCHIVED: "Cet élément est archivé.",
  UNDO_WINDOW_CLOSED: "Seules les exécutions du jour peuvent être annulées.",
  ALREADY_COMPLETED: "Déjà terminé.",
  ALREADY_CLAIMED_TODAY: "Le bonus du jour a déjà été récupéré.",
  INSUFFICIENT_GOLD: "Pas assez d'Or.",
  ALREADY_CLAIMED: "Déjà obtenu.",
  INSUFFICIENT_STAT_POINTS: "Pas assez de points de statistique.",
  MAX_LEVEL: "Niveau maximum atteint.",
};

function signed(amount: number): string {
  return `${amount < 0 ? "−" : "+"}${Math.abs(amount)}`;
}

/** `+50 EXP · +5 Or · +1 pt de stat`, zero amounts left out. */
export function formatReward(reward: Reward): string {
  const parts: string[] = [];
  if (reward.exp !== 0) parts.push(`${signed(reward.exp)} EXP`);
  if (reward.gold !== 0) parts.push(`${signed(reward.gold)} Or`);
  if (reward.statPoints !== 0) {
    parts.push(
      `${signed(reward.statPoints)} pt${Math.abs(reward.statPoints) > 1 ? "s" : ""} de stat`,
    );
  }
  return parts.join(" · ");
}

export const NOTIFICATION_KINDS = [
  "HABIT",
  "LOGIN",
  "ADJUSTMENT",
  "REVERSED",
  "LEVEL_UP",
  "RANK_UP",
  "STREAK_LOST",
  "TASK",
  "QUEST",
  "SKILL",
  "PURCHASE",
  "REWARD",
  "STAT_UPGRADE",
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];
