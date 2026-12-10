import type { PrismaClient } from "../../generated/prisma/client";
import { seedDatabase } from "../seed";
import { createContext, type ServiceContext } from "./context";
import { ServiceError, type ServiceErrorCode } from "./errors";

/** Helpers shared by the service tests (not imported by application code). */

/** A context at a fixed instant, in UTC with a day that starts at midnight unless told otherwise. */
export function ctxAt(
  db: PrismaClient,
  iso: string,
  overrides: Partial<Omit<ServiceContext, "db" | "now">> = {},
): ServiceContext {
  return createContext(db, { now: new Date(iso), timeZone: "UTC", dayStartHour: 0, ...overrides });
}

/** Empties the game tables and re-seeds the defaults, so each test starts from a fresh player. */
export async function resetGame(db: PrismaClient): Promise<void> {
  await db.notification.deleteMany();
  await db.habitLog.deleteMany();
  await db.habit.deleteMany();
  await db.transaction.deleteMany({ where: { reversalOfId: { not: null } } });
  await db.transaction.deleteMany();
  await db.statTransaction.deleteMany();
  await db.lifeArea.deleteMany();
  await db.setting.deleteMany({ where: { key: "lastRolloverDay" } });
  await db.avatar.deleteMany();
  await seedDatabase(db);
}

/** Resolves with the `ServiceError` raised by the promise (fails the test when it resolves). */
export async function errorOf(promise: Promise<unknown>): Promise<ServiceError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ServiceError) return error;
    throw error;
  }
  throw new Error("Expected the call to raise a ServiceError");
}

export async function expectCode(promise: Promise<unknown>, code: ServiceErrorCode): Promise<void> {
  const error = await errorOf(promise);
  if (error.code !== code) throw new Error(`Expected ${code}, got ${error.code}: ${error.message}`);
}
