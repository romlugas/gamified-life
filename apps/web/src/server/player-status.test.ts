import { describe, expect, it } from "vitest";
import type { DashboardDto } from "./services";
import { toPlayerStatus } from "./player-status";

function dashboard(over: { progress: number; streak: number }): DashboardDto {
  return {
    gold: 10,
    statPoints: 4,
    unreadNotifications: 3,
    player: { level: 2, progress: over.progress, rank: { tier: 3, name: "Aventurier" } },
    login: { streak: over.streak },
  } as unknown as DashboardDto;
}

describe("toPlayerStatus", () => {
  it("maps the dashboard read model", () => {
    expect(toPlayerStatus(dashboard({ progress: 0.456, streak: 2 }))).toEqual({
      level: 2, levelPercent: 45, gold: 10, statPoints: 4, loginStreak: 2, unreadNotifications: 3,
      rankTier: 3, rankName: "Aventurier", character: null,
    });
  });

  it("carries the chosen character", () => {
    expect(toPlayerStatus(dashboard({ progress: 0, streak: 0 }), "sana").character).toBe("sana");
  });

  it("uses the streak computed by the service (0 once broken)", () => {
    expect(toPlayerStatus(dashboard({ progress: 0, streak: 0 })).loginStreak).toBe(0);
  });
});
