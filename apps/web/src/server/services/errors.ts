import type { ErrorCode } from "@gamified-life/engine";

/**
 * Every error a service can raise: the engine's rule errors (spec §7) plus the errors of the
 * service layer itself. Actions turn them into `{ ok: false, error: { code, message } }`.
 */
export type ServiceErrorCode =
  | ErrorCode
  | "VALIDATION"
  | "NOT_FOUND"
  | "NOT_SET_UP"
  | "HAS_HISTORY"
  | "NOTHING_TO_UNDO"
  | "NOT_COMPLETED"
  | "ALREADY_REVERSED"
  | "INTERNAL";

export type FieldErrors = Record<string, string[]>;

export class ServiceError extends Error {
  constructor(
    readonly code: ServiceErrorCode,
    message: string,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}
