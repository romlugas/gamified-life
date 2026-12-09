/** Name of the session cookie (ADR 0001 D5). The value is the random session id. */
export const SESSION_COOKIE = "gl_session";

/** A session lives 30 days after its last renewal (sliding expiry). */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;

/** The expiry is pushed back at most once per hour, so reads do not write on every request. */
export const SESSION_RENEW_AFTER_MS = 60 * 60 * 1000;

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 256;
export const USERNAME_MAX_LENGTH = 64;

/** Fixed primary key of the only account: a second `User` row is impossible, even under a race. */
export const OWNER_USER_ID = "owner";

/** Failed logins allowed per IP in one window. */
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
/** Backstop across all IPs, in case the IP header is forged (no reverse proxy in front). */
export const LOGIN_GLOBAL_MAX_FAILURES = 50;
