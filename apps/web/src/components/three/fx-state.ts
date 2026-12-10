import { EFFECT_MS, type SceneEffect } from "./effects";

export interface QueuedEffect {
  effect: SceneEffect;
  startAt: number;
}

/** Overlap between two consecutive effects (design 5.1). */
const OVERLAP_MS = 150;

/**
 * Mutable, non-React state shared by the scene parts. Effects are queued with `push`, taken out by the
 * effects layer in the frame loop with `due`, and the parts read the timestamps to animate themselves.
 * Times are `performance.now()` milliseconds.
 */
export class FxState {
  private queue: QueuedEffect[] = [];
  private busyUntil = 0;
  playerLevelAt = -Infinity;
  rankAt = -Infinity;
  flareAt = -Infinity;
  lostAt = -Infinity;
  areaLevelAt = new Map<string, number>();
  expAt = new Map<string, number>();
  goldAt = -Infinity;
  /** Called after `push`; lets a demand-driven renderer wake up. */
  private onPush?: () => void;

  setWakeListener(listener: (() => void) | undefined): void {
    this.onPush = listener;
  }

  push(effects: readonly SceneEffect[], now = performance.now()): void {
    for (const effect of effects) {
      const startAt = Math.max(now, this.busyUntil - OVERLAP_MS);
      this.queue.push({ effect, startAt });
      this.busyUntil = startAt + EFFECT_MS[effect.kind];
    }
    if (effects.length > 0) this.onPush?.();
  }

  /** Effects whose start time has come; marks the timestamps the parts animate from. */
  due(now = performance.now()): SceneEffect[] {
    const ready = this.queue.filter((q) => q.startAt <= now);
    if (ready.length === 0) return [];
    this.queue = this.queue.filter((q) => q.startAt > now);
    for (const { effect: e } of ready) {
      if (e.kind === "player-level-up") this.playerLevelAt = now;
      else if (e.kind === "rank-up") this.rankAt = now;
      else if (e.kind === "streak-flare") this.flareAt = now;
      else if (e.kind === "streak-lost") this.lostAt = now;
      else if (e.kind === "gold") this.goldAt = now;
      else if (e.kind === "area-level-up") this.areaLevelAt.set(e.areaId, now);
      else if (e.kind === "exp" && e.areaId) this.expAt.set(e.areaId, now);
    }
    return ready.map((q) => q.effect);
  }

  get pending(): boolean {
    return this.queue.length > 0;
  }
}

/** 0 to 1 progress of an effect started at `at`, or null when it is not running. */
export function phase(at: number, durationMs: number, now = performance.now()): number | null {
  const p = (now - at) / durationMs;
  return p >= 0 && p < 1 ? p : null;
}

/** Camera dolly amount for RANK_UP: in over 0.6 s, hold, back over 0.6 s (0 to 1). */
export function dolly(p: number | null): number {
  if (p === null) return 0;
  const ms = p * 2400;
  if (ms < 600) return ms / 600;
  if (ms > 1800) return Math.max(0, (2400 - ms) / 600);
  return 1;
}
