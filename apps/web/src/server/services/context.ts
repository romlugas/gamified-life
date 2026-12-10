import { gameDay, type DomainEvent } from "@gamified-life/engine";
import type { Prisma, PrismaClient } from "../../generated/prisma/client";

/** A Prisma client or the client of an open transaction. */
export type Tx = Prisma.TransactionClient;
export type Db = PrismaClient | Tx;

/**
 * What every service needs: the database, the current instant and the game-day settings. The
 * clock is a field (not `new Date()` inside services) so tests can move time, exactly like the
 * engine receives the instant from its caller.
 */
export interface ServiceContext {
  db: PrismaClient;
  now: Date;
  timeZone: string;
  dayStartHour: number;
}

export interface ServiceResult<T> {
  data: T;
  events: DomainEvent[];
}

export interface ClockSettings {
  timeZone: string;
  dayStartHour: number;
}

const warned = new Set<string>();
function warnOnce(message: string): void {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

/** `TZ` (IANA name, default UTC) and `DAY_START_HOUR` (0-23, default 0). Invalid values fall back. */
export function readClockSettings(env: Readonly<Record<string, string | undefined>> = process.env): ClockSettings {
  let timeZone = env.TZ?.trim() || "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
  } catch {
    warnOnce(`TZ="${timeZone}" is not a valid IANA time zone, using UTC.`);
    timeZone = "UTC";
  }
  let dayStartHour = 0;
  const raw = env.DAY_START_HOUR?.trim();
  if (raw) {
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 23) dayStartHour = parsed;
    else warnOnce(`DAY_START_HOUR="${raw}" is not an integer between 0 and 23, using 0.`);
  }
  return { timeZone, dayStartHour };
}

/** Context for one request or job run: the given client, the real clock and the environment. */
export function createContext(
  db: PrismaClient,
  overrides: Partial<Omit<ServiceContext, "db">> = {},
): ServiceContext {
  return { db, now: new Date(), ...readClockSettings(), ...overrides };
}

/** The current game day (spec §1). */
export function today(ctx: ServiceContext): string {
  return gameDay(ctx.now, ctx.timeZone, ctx.dayStartHour);
}

/** Runs `fn` in one database transaction: everything it writes is committed together or not at all. */
export function inTransaction<T>(ctx: ServiceContext, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return ctx.db.$transaction(fn);
}
