import type { DomainEvent, ErrorCode } from "@gamified-life/engine";

/**
 * What every game server action returns, so `runAction` can show toasts and feed the event bus.
 * Plain data only: it crosses the server/client boundary.
 */
export type ActionResult<T = undefined> =
  | { ok: true; data?: T; events: DomainEvent[] }
  | { ok: false; error: ErrorCode | "UNKNOWN"; message?: string; missingGold?: number };
