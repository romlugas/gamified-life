import type { ActionResult } from "@/server/actions/result";
import { t } from "@/i18n/fr";
import { eventBus } from "./event-bus";
import { errorToToast, eventsToToasts, type ToastContext } from "./toast-mapping";
import { toastStore } from "./toast-store";

/**
 * The one way a client component calls a game server action:
 *
 *   const result = await runAction(completeHabit, { habitId }, { context: { areaNames } });
 *
 * - failure: shows the error toast (or the engine error message), returns the result;
 * - success: publishes the engine `events` on the bus and shows the toasts built from them.
 * A thrown error (server down, network) becomes a danger toast; it never reaches the caller.
 */
export async function runAction<Input, Data>(
  action: (input: Input) => Promise<ActionResult<Data>>,
  input: Input,
  options: { context?: ToastContext } = {},
): Promise<ActionResult<Data>> {
  let result: ActionResult<Data>;
  try {
    result = await action(input);
  } catch (error) {
    // Next.js redirect()/notFound() are thrown on purpose and must keep working.
    if (isNextControlFlow(error)) throw error;
    result = { ok: false, error: { code: "INTERNAL", message: t("error.network") } };
  }
  if (!result.ok) {
    toastStore.push(errorToToast(result.error));
    return result;
  }
  eventBus.publish(result.events);
  toastStore.pushAll(eventsToToasts(result.events, options.context));
  return result;
}

function isNextControlFlow(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("digest" in error)) return false;
  const digest = (error as { digest: unknown }).digest;
  return typeof digest === "string" && (digest.startsWith("NEXT_REDIRECT") || digest.startsWith("NEXT_HTTP_ERROR_FALLBACK") || digest === "NEXT_NOT_FOUND");
}
