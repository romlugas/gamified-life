import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "./constants";

/** True when the browser reached us over HTTPS (directly or through a proxy that says so). */
export function isSecureRequest(
  headers: { get(name: string): string | null },
  url?: string,
): boolean {
  const forwarded = headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwarded) return forwarded === "https";
  return url ? url.toLowerCase().startsWith("https:") : false;
}

export interface SessionCookieOptions {
  httpOnly: true;
  sameSite: "lax";
  path: "/";
  secure: boolean;
  maxAge: number;
}

export function sessionCookieOptions(secure: boolean): SessionCookieOptions {
  return { httpOnly: true, sameSite: "lax", path: "/", secure, maxAge: SESSION_TTL_SECONDS };
}

export { SESSION_COOKIE };
