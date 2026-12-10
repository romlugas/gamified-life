import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "../../generated/prisma/client";
import type { RolloverResult } from "../services/rollover";
import { BOUNDARY_MARGIN_MS, RETRY_DELAY_MS, startRolloverScheduler } from "./rollover-scheduler";

const fakeDb = {} as PrismaClient;
const HOUR = 3_600_000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-09T22:00:00Z"));
  vi.stubEnv("TZ", "UTC");
  vi.stubEnv("DAY_START_HOUR", "0");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const result = (day: string): RolloverResult => ({ day, ran: true, events: [] });

describe("startRolloverScheduler", () => {
  it("runs a catch-up at startup, then again at each day boundary", async () => {
    const run = vi.fn(async (_db: PrismaClient, now: Date) =>
      result(now.toISOString().slice(0, 10)),
    );
    const scheduler = startRolloverScheduler(() => fakeDb, { run, log: () => undefined });
    await vi.advanceTimersByTimeAsync(0);
    expect(run).toHaveBeenCalledTimes(1);

    // Midnight is 2 hours away; the run happens 5 seconds after it.
    await vi.advanceTimersByTimeAsync(2 * HOUR + BOUNDARY_MARGIN_MS - 1000);
    expect(run).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(run).toHaveBeenCalledTimes(2);
    // The boundary is found to the second, so the run is 5 to 6 seconds after midnight.
    const ranAt = run.mock.calls[1]![1].getTime() - Date.parse("2026-12-10T00:00:00Z");
    expect(ranAt).toBeGreaterThanOrEqual(BOUNDARY_MARGIN_MS);
    expect(ranAt).toBeLessThanOrEqual(BOUNDARY_MARGIN_MS + 1000);

    // The timer is re-armed for the following midnight, not a fixed 24 hours later.
    await vi.advanceTimersByTimeAsync(24 * HOUR);
    expect(run).toHaveBeenCalledTimes(3);
    scheduler.stop();
    await vi.advanceTimersByTimeAsync(48 * HOUR);
    expect(run).toHaveBeenCalledTimes(3);
  });

  it("logs a failure, retries soon and keeps running", async () => {
    const run = vi
      .fn<(db: PrismaClient, now: Date) => Promise<RolloverResult>>()
      .mockRejectedValueOnce(new Error("database is locked"))
      .mockResolvedValue(result("2026-12-09"));
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const scheduler = startRolloverScheduler(() => fakeDb, { run, log: () => undefined });
    await vi.advanceTimersByTimeAsync(0);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("failed"), "database is locked");
    expect(run).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(RETRY_DELAY_MS);
    expect(run).toHaveBeenCalledTimes(2);
    scheduler.stop();
    error.mockRestore();
  });
});
