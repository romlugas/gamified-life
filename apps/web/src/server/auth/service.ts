import type { PrismaClient } from "../../generated/prisma/client";
import {
  OWNER_USER_ID,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
} from "./constants";
import { hashPassword, verifyPassword, type ScryptParams } from "./password";
import type { LoginLimiters } from "./rate-limit";
import { createSession, deleteSession, purgeExpiredSessions, type SessionInfo } from "./session";

/** Framework-free auth logic (database in, plain values out). The Next.js glue is in next.ts. */

export type SetupErrorCode =
  "username" | "password_short" | "password_long" | "mismatch" | "closed";

export class SetupError extends Error {
  constructor(readonly code: SetupErrorCode) {
    super(`Setup refused: ${code}`);
    this.name = "SetupError";
  }
}

export async function hasUser(db: PrismaClient): Promise<boolean> {
  return (await db.user.count()) > 0;
}

export function normalizeUsername(raw: string): string {
  return raw.trim();
}

function hasControlCharacter(value: string): boolean {
  return [...value].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);
}

/** Throws a SetupError for an unacceptable username or password. */
export function validateCredentials(input: {
  username: string;
  password: string;
  confirmation?: string;
}): { username: string } {
  const username = normalizeUsername(input.username);
  if (
    username.length === 0 ||
    username.length > USERNAME_MAX_LENGTH ||
    hasControlCharacter(username)
  ) {
    throw new SetupError("username");
  }
  const length = [...input.password].length;
  if (length < PASSWORD_MIN_LENGTH) throw new SetupError("password_short");
  if (length > PASSWORD_MAX_LENGTH) throw new SetupError("password_long");
  if (input.confirmation !== undefined && input.confirmation !== input.password) {
    throw new SetupError("mismatch");
  }
  return { username };
}

/**
 * Creates the one and only account (first-run setup). Fails with `closed` when a user exists. The
 * row has a fixed primary key, so two concurrent setups cannot both succeed.
 */
export async function createInitialUser(
  db: PrismaClient,
  input: { username: string; password: string; confirmation?: string },
  scryptParams?: ScryptParams,
): Promise<{ id: string; username: string }> {
  const { username } = validateCredentials(input);
  if (await hasUser(db)) throw new SetupError("closed");
  const passwordHash = await hashPassword(input.password, scryptParams);
  try {
    const user = await db.user.create({ data: { id: OWNER_USER_ID, username, passwordHash } });
    return { id: user.id, username: user.username };
  } catch (error) {
    // P2002: unique constraint, someone else created the account first.
    if ((error as { code?: string }).code === "P2002") throw new SetupError("closed");
    throw error;
  }
}

export type LoginResult =
  | { ok: true; session: SessionInfo }
  | { ok: false; reason: "invalid" }
  | { ok: false; reason: "setup_required" }
  | { ok: false; reason: "rate_limited"; retryAfterSeconds: number };

/** Hash checked when the username is wrong, so a wrong username costs as much time as a wrong password. */
let dummyHash: Promise<string> | undefined;
function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword("not-the-password");
  return dummyHash;
}

/**
 * Checks the credentials and opens a session. 5 failures per IP in 15 minutes lock that IP out
 * (a looser global limit backs it up). A locked-out caller is refused before any hashing.
 */
export async function login(
  db: PrismaClient,
  input: { username: string; password: string; ip: string },
  limiters: LoginLimiters,
  now: Date = new Date(),
): Promise<LoginResult> {
  const ipDecision = limiters.perIp.check(input.ip);
  const globalDecision = limiters.global.check("*");
  if (!ipDecision.allowed || !globalDecision.allowed) {
    const retryAfterMs = Math.max(
      ipDecision.allowed ? 0 : ipDecision.retryAfterMs,
      globalDecision.allowed ? 0 : globalDecision.retryAfterMs,
    );
    return { ok: false, reason: "rate_limited", retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
  }

  // Count the attempt NOW, before any await: concurrent requests would otherwise all pass the
  // check above and only be counted once their (slow) hash comparison ends. The slots are given
  // back below unless the password was wrong.
  const releaseIp = limiters.perIp.reserve(input.ip);
  const releaseGlobal = limiters.global.reserve("*");
  let guessedWrong = false;
  try {
    const user = await db.user.findFirst();
    if (!user) return { ok: false, reason: "setup_required" };

    const usernameMatches =
      normalizeUsername(input.username).toLowerCase() === user.username.toLowerCase();
    const passwordMatches = await verifyPassword(
      input.password.slice(0, PASSWORD_MAX_LENGTH * 4),
      usernameMatches ? user.passwordHash : await getDummyHash(),
    );
    if (!usernameMatches || !passwordMatches) {
      guessedWrong = true;
      return { ok: false, reason: "invalid" };
    }

    // Success: a good login clears this IP's count and does not use up the global budget.
    limiters.perIp.reset(input.ip);
    releaseGlobal();
    await purgeExpiredSessions(db, now);
    return { ok: true, session: await createSession(db, now) };
  } finally {
    // Not a wrong guess (no account yet, database error...): do not charge the caller.
    if (!guessedWrong) {
      releaseIp();
      releaseGlobal();
    }
  }
}

export async function logout(db: PrismaClient, token: string | undefined | null): Promise<void> {
  await deleteSession(db, token);
}

/**
 * `RESET_AUTH=true` at startup (password recovery): deletes the account and every session, so the
 * first-run setup is available again. Game data is not touched. Returns whether a reset happened.
 */
export async function resetAuthIfRequested(
  db: PrismaClient,
  env: Record<string, string | undefined> = process.env,
  log: Pick<Console, "warn"> = console,
): Promise<boolean> {
  if (env.RESET_AUTH?.trim().toLowerCase() !== "true") return false;
  const [sessions, users] = await db.$transaction([db.session.deleteMany(), db.user.deleteMany()]);
  log.warn(
    `[auth] RESET_AUTH=true: deleted ${users.count} user(s) and ${sessions.count} session(s). ` +
      "Open /setup to create a new account, then remove RESET_AUTH and restart (it runs at every start).",
  );
  return true;
}
