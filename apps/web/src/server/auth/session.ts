import { randomBytes } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client";
import { SESSION_RENEW_AFTER_MS, SESSION_TTL_MS } from "./constants";

export interface SessionInfo {
  id: string;
  expiresAt: Date;
}

/** 32 random bytes in base64url: 43 characters. */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function isWellFormedToken(token: string | undefined | null): token is string {
  return typeof token === "string" && TOKEN_PATTERN.test(token);
}

/** Creates a session row. The id is random and is also the cookie value. */
export async function createSession(
  db: PrismaClient,
  now: Date = new Date(),
): Promise<SessionInfo> {
  const id = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  await db.session.create({ data: { id, expiresAt, lastSeenAt: now } });
  return { id, expiresAt };
}

/**
 * Looks a session up. Returns null when the token is malformed, unknown or expired (an expired row
 * is deleted). A valid session is renewed (sliding expiry): its expiry moves to now + 30 days, at
 * most once per hour.
 */
export async function validateSession(
  db: PrismaClient,
  token: string | undefined | null,
  now: Date = new Date(),
): Promise<SessionInfo | null> {
  if (!isWellFormedToken(token)) return null;
  const session = await db.session.findUnique({ where: { id: token } });
  if (!session) return null;
  if (session.expiresAt.getTime() <= now.getTime()) {
    await db.session.deleteMany({ where: { id: token } });
    return null;
  }
  if (now.getTime() - session.lastSeenAt.getTime() >= SESSION_RENEW_AFTER_MS) {
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
    await db.session.updateMany({ where: { id: token }, data: { expiresAt, lastSeenAt: now } });
    return { id: token, expiresAt };
  }
  return { id: token, expiresAt: session.expiresAt };
}

export async function deleteSession(
  db: PrismaClient,
  token: string | undefined | null,
): Promise<void> {
  if (!isWellFormedToken(token)) return;
  await db.session.deleteMany({ where: { id: token } });
}

/** Housekeeping: removes expired rows. Returns how many were deleted. */
export async function purgeExpiredSessions(
  db: PrismaClient,
  now: Date = new Date(),
): Promise<number> {
  const { count } = await db.session.deleteMany({ where: { expiresAt: { lte: now } } });
  return count;
}
