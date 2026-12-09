import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { SESSION_COOKIE } from "./constants";
import { isSecureRequest } from "./cookie";
import { validateSession, type SessionInfo } from "./session";
import { hasUser } from "./service";

/**
 * Next.js glue for the auth core: reads the cookie, redirects. Everything that protects data goes
 * through `requireSession()`; the proxy (src/proxy.ts) is only a cheap pre-check.
 */

/** The current session, or null. Never redirects. */
export async function getSession(): Promise<SessionInfo | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return validateSession(getDb(), token);
}

/**
 * Guard for pages, layouts, route handlers and **every server action**: returns the session or
 * redirects to `/setup` (no account yet) or `/login`. A layout alone is not enough, because layouts
 * are not re-rendered on client navigation and server actions are public endpoints.
 */
export async function requireSession(): Promise<SessionInfo> {
  const session = await getSession();
  if (session) return session;
  redirect((await hasUser(getDb())) ? "/login" : "/setup");
}

/**
 * Wraps a server action so that it cannot run without a session:
 *
 *   export const createHabit = withSession(async (session, input: HabitInput) => { ... });
 *
 * Remember that `"use server"` files may only export async functions.
 */
export function withSession<Args extends unknown[], Result>(
  action: (session: SessionInfo, ...args: Args) => Promise<Result>,
): (...args: Args) => Promise<Result> {
  return async (...args: Args) => action(await requireSession(), ...args);
}

/** Whether the request came in over HTTPS, honouring `X-Forwarded-Proto`. */
export async function requestIsSecure(): Promise<boolean> {
  return isSecureRequest(await headers());
}
