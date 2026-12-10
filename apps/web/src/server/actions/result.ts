import type { DomainEvent } from "@gamified-life/engine";
import { revalidatePath } from "next/cache";
import { getDb } from "../db";
import { requireSession } from "../auth/next";
import { createContext, type ServiceContext, type ServiceResult } from "../services/context";
import { ServiceError, type FieldErrors, type ServiceErrorCode } from "../services/errors";
import { ERROR_MESSAGES } from "../services/messages";

/**
 * Shared plumbing of the server actions. This file has no `"use server"` directive on purpose:
 * only the action files do, and they may only export async functions.
 */

export type ActionResult<T> =
  | { ok: true; data: T; events: DomainEvent[] }
  | {
      ok: false;
      error: { code: ServiceErrorCode; message: string; fieldErrors?: FieldErrors };
    };

/**
 * Runs one action: checks the session (redirects to /login or /setup without one), builds the
 * service context, calls the service, revalidates the pages that show game state and wraps the
 * outcome. Known errors become `{ ok: false }`; anything else is logged on the server and
 * reported as `INTERNAL` without details.
 */
export async function runAction<T>(
  service: (ctx: ServiceContext) => Promise<ServiceResult<T>>,
  options: { revalidate?: boolean } = {},
): Promise<ActionResult<T>> {
  await requireSession();
  try {
    const result = await service(createContext(getDb()));
    if (options.revalidate !== false) revalidatePath("/", "layout");
    return { ok: true, data: result.data, events: result.events };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
        },
      };
    }
    console.error("[action] unexpected error:", error);
    return { ok: false, error: { code: "INTERNAL", message: ERROR_MESSAGES.INTERNAL } };
  }
}
