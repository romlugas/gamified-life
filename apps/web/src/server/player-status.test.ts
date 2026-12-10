import { describe, expect, it } from "vitest";
import { toPlayerStatus } from "./player-status";

describe("toPlayerStatus", () => {
  it("starts at level 1 with no EXP", () => {
    const status = toPlayerStatus({ totalExp: 0, gold: 10, statPoints: 0, loginStreak: 0 }, 3);
    expect(status).toMatchObject({ level: 1, levelPercent: 0, gold: 10, unreadNotifications: 3 });
  });

  it("keeps the percent between 0 and 99", () => {
    const status = toPlayerStatus({ totalExp: 40, gold: 0, statPoints: 4, loginStreak: 2 }, 0);
    expect(status.levelPercent).toBeGreaterThanOrEqual(0);
    expect(status.levelPercent).toBeLessThan(100);
    expect(status.statPoints).toBe(4);
  });
});
