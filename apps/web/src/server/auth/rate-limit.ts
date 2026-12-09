import { LOGIN_GLOBAL_MAX_FAILURES, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS } from "./constants";

export type RateLimitDecision = { allowed: true } | { allowed: false; retryAfterMs: number };

interface Entry {
  failures: number;
  windowStart: number;
}

export interface RateLimiterOptions {
  maxFailures?: number;
  windowMs?: number;
  /** Upper bound on tracked keys, so a flood of forged IPs cannot grow the memory without limit. */
  maxKeys?: number;
  now?: () => number;
}

/**
 * In-memory limiter on failed attempts: `maxFailures` failures per key inside a fixed window that
 * starts at the first failure. State is lost on restart, which is fine for a single container.
 */
export class FailureRateLimiter {
  private readonly entries = new Map<string, Entry>();
  private readonly maxFailures: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;
  private readonly now: () => number;

  constructor(options: RateLimiterOptions = {}) {
    this.maxFailures = options.maxFailures ?? LOGIN_MAX_FAILURES;
    this.windowMs = options.windowMs ?? LOGIN_WINDOW_MS;
    this.maxKeys = options.maxKeys ?? 10_000;
    this.now = options.now ?? Date.now;
  }

  /** Whether `key` may try again. Does not count as an attempt. */
  check(key: string): RateLimitDecision {
    const entry = this.live(key);
    if (!entry || entry.failures < this.maxFailures) return { allowed: true };
    return { allowed: false, retryAfterMs: entry.windowStart + this.windowMs - this.now() };
  }

  recordFailure(key: string): void {
    const entry = this.live(key);
    if (entry) {
      entry.failures += 1;
      return;
    }
    if (this.entries.size >= this.maxKeys) this.makeRoom();
    this.entries.set(key, { failures: 1, windowStart: this.now() });
  }

  /**
   * Counts an attempt right now (like `recordFailure`) and returns a function that gives it back.
   * Synchronous on purpose: callers reserve before any `await`, so concurrent attempts cannot all
   * pass `check()` before one of them is counted. The give-back is a no-op when the window the
   * attempt was counted in has already ended.
   */
  reserve(key: string): () => void {
    this.recordFailure(key);
    const entry = this.entries.get(key);
    const windowStart = entry?.windowStart;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const current = this.live(key);
      if (!current || current.windowStart !== windowStart) return;
      current.failures -= 1;
      if (current.failures <= 0) this.entries.delete(key);
    };
  }

  reset(key: string): void {
    this.entries.delete(key);
  }

  get size(): number {
    return this.entries.size;
  }

  /** The entry of `key` if its window is still open (an elapsed one is dropped). */
  private live(key: string): Entry | undefined {
    const entry = this.entries.get(key);
    if (entry && this.now() - entry.windowStart >= this.windowMs) {
      this.entries.delete(key);
      return undefined;
    }
    return entry;
  }

  private makeRoom(): void {
    const now = this.now();
    for (const [key, entry] of this.entries) {
      if (now - entry.windowStart >= this.windowMs) this.entries.delete(key);
    }
    // Still full: drop the oldest entries (Map keeps insertion order).
    for (const key of this.entries.keys()) {
      if (this.entries.size < this.maxKeys) break;
      this.entries.delete(key);
    }
  }
}

export interface LoginLimiters {
  perIp: FailureRateLimiter;
  global: FailureRateLimiter;
}

export function createLoginLimiters(now?: () => number): LoginLimiters {
  return {
    perIp: new FailureRateLimiter({ now }),
    global: new FailureRateLimiter({ maxFailures: LOGIN_GLOBAL_MAX_FAILURES, now }),
  };
}

const globalForLimiters = globalThis as unknown as { __gamifiedLifeLoginLimiters?: LoginLimiters };

/** The process-wide limiters (kept on globalThis so hot reloads do not reset them). */
export function getLoginLimiters(): LoginLimiters {
  globalForLimiters.__gamifiedLifeLoginLimiters ??= createLoginLimiters();
  return globalForLimiters.__gamifiedLifeLoginLimiters;
}

/**
 * Best-effort client address for rate limiting. Behind a reverse proxy the last `X-Forwarded-For`
 * entry is the one the proxy appended; without a proxy the header is client-controlled, which is
 * why a global limit backs up the per-IP one.
 */
export function clientIp(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const last = forwarded.split(",").at(-1)?.trim();
    if (last) return last.slice(0, 64);
  }
  const real = headers.get("x-real-ip")?.trim();
  return real ? real.slice(0, 64) : "unknown";
}
