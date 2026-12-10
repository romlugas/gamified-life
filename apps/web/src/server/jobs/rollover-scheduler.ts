import type { PrismaClient } from "../../generated/prisma/client";
import { createContext } from "../services/context";
import { runRollover, type RolloverResult } from "../services/rollover";
import { msUntilNextGameDay } from "./next-day";

/** The timer fires a little after the boundary so the clock is surely on the new game day. */
export const BOUNDARY_MARGIN_MS = 5000;
/** After a failed run, try again soon instead of waiting for the next day. */
export const RETRY_DELAY_MS = 5 * 60 * 1000;

export interface RolloverScheduler {
  stop(): void;
}

export interface SchedulerOptions {
  now?: () => Date;
  run?: (db: PrismaClient, now: Date) => Promise<RolloverResult>;
  log?: (message: string) => void;
}

async function defaultRun(db: PrismaClient, now: Date): Promise<RolloverResult> {
  return runRollover(createContext(db, { now }));
}

/**
 * Starts the in-process daily job (ADR 0001 D6): a catch-up rollover now, then a `setTimeout` to
 * the next day boundary, re-armed after every run (DST-safe, no 24-hour interval). A failure is
 * logged and retried; it never stops the server. One container is one process, so it cannot run
 * twice at once.
 */
export function startRolloverScheduler(
  getDb: () => PrismaClient,
  options: SchedulerOptions = {},
): RolloverScheduler {
  const now = options.now ?? (() => new Date());
  const run = options.run ?? defaultRun;
  const log = options.log ?? ((message: string) => console.log(message));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const arm = (delay: number) => {
    if (stopped) return;
    timer = setTimeout(() => void tick(), delay);
    timer.unref?.();
  };

  const tick = async () => {
    let delay: number;
    try {
      const at = now();
      const result = await run(getDb(), at);
      if (result.ran) log(`[rollover] ${result.day}: ${result.events.length} streak(s) lost`);
      const ctx = createContext(getDb(), { now: at });
      delay = msUntilNextGameDay(at, ctx.timeZone, ctx.dayStartHour) + BOUNDARY_MARGIN_MS;
    } catch (error) {
      console.error(
        "[rollover] failed, retrying later:",
        error instanceof Error ? error.message : error,
      );
      delay = RETRY_DELAY_MS;
    }
    arm(delay);
  };

  void tick();
  return {
    stop() {
      stopped = true;
      if (timer) clearTimeout(timer);
    },
  };
}
