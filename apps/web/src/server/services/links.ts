import type { Db } from "./context";
import { ServiceError, type FieldErrors } from "./errors";
import { ERROR_MESSAGES } from "./messages";

export interface LinkIds {
  lifeAreaId?: string | null | undefined;
  questId?: string | null | undefined;
  skillId?: string | null | undefined;
  customRewardId?: string | null | undefined;
}

/**
 * Checks that every given link points to an existing row. A bad link is a validation error on
 * that field (not `NOT_FOUND`, which is about the entity being edited).
 */
export async function assertLinksExist(db: Db, links: LinkIds): Promise<void> {
  const checks: Array<[keyof LinkIds, string, Promise<unknown> | null]> = [
    [
      "lifeAreaId",
      "Unknown Life Area",
      links.lifeAreaId
        ? db.lifeArea.findUnique({ where: { id: links.lifeAreaId }, select: { id: true } })
        : null,
    ],
    [
      "questId",
      "Unknown quest",
      links.questId
        ? db.quest.findUnique({ where: { id: links.questId }, select: { id: true } })
        : null,
    ],
    [
      "skillId",
      "Unknown skill",
      links.skillId
        ? db.skill.findUnique({ where: { id: links.skillId }, select: { id: true } })
        : null,
    ],
    [
      "customRewardId",
      "Unknown Custom Reward",
      links.customRewardId
        ? db.customReward.findUnique({ where: { id: links.customRewardId }, select: { id: true } })
        : null,
    ],
  ];
  const fieldErrors: FieldErrors = {};
  for (const [field, message, lookup] of checks) {
    if (lookup && (await lookup) === null) fieldErrors[field] = [message];
  }
  if (Object.keys(fieldErrors).length > 0) {
    throw new ServiceError("VALIDATION", ERROR_MESSAGES.VALIDATION, fieldErrors);
  }
}

/** ISO 8601 string of an optional instant, so a value survives the server action round trip. */
export function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}
