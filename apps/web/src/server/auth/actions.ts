"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { SESSION_COOKIE } from "./constants";
import { isSecureRequest, sessionCookieOptions } from "./cookie";
import { clientIp, getLoginLimiters } from "./rate-limit";
import { SetupError, createInitialUser, login, logout } from "./service";
import { createSession } from "./session";

/** Server actions behind the /setup and /login forms and the logout button. */

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** First-run setup: creates the account, opens a session, goes to the app. */
export async function setupAction(formData: FormData): Promise<void> {
  const db = getDb();
  try {
    await createInitialUser(db, {
      username: text(formData, "username"),
      password: text(formData, "password"),
      confirmation: text(formData, "confirmation"),
    });
  } catch (error) {
    if (error instanceof SetupError) redirect(`/setup?error=${error.code}`);
    throw error;
  }
  const session = await createSession(db);
  const secure = isSecureRequest(await headers());
  (await cookies()).set(SESSION_COOKIE, session.id, sessionCookieOptions(secure));
  redirect("/");
}

export async function loginAction(formData: FormData): Promise<void> {
  const requestHeaders = await headers();
  const result = await login(
    getDb(),
    {
      username: text(formData, "username"),
      password: text(formData, "password"),
      ip: clientIp(requestHeaders),
    },
    getLoginLimiters(),
  );
  if (!result.ok) {
    if (result.reason === "setup_required") redirect("/setup");
    redirect(`/login?error=${result.reason === "rate_limited" ? "rate_limited" : "invalid"}`);
  }
  const secure = isSecureRequest(requestHeaders);
  (await cookies()).set(SESSION_COOKIE, result.session.id, sessionCookieOptions(secure));
  redirect("/");
}

/** Deletes the session row and the cookie. Safe to call without a session. */
export async function logoutAction(): Promise<void> {
  const store = await cookies();
  await logout(getDb(), store.get(SESSION_COOKIE)?.value);
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
