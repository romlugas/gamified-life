import { describe, expect, it } from "vitest";
import { FailureRateLimiter, clientIp, createLoginLimiters } from "./rate-limit";

function clock(start = 1_000_000) {
  let now = start;
  return { now: () => now, advance: (ms: number) => (now += ms) };
}

const MIN = 60_000;

describe("FailureRateLimiter", () => {
  it("allows 5 failures, then refuses until the window ends", () => {
    const c = clock();
    const limiter = new FailureRateLimiter({ now: c.now });
    for (let i = 0; i < 5; i++) {
      expect(limiter.check("1.2.3.4")).toEqual({ allowed: true });
      limiter.recordFailure("1.2.3.4");
    }
    c.advance(5 * MIN);
    expect(limiter.check("1.2.3.4")).toEqual({ allowed: false, retryAfterMs: 10 * MIN });
    c.advance(10 * MIN - 1);
    expect(limiter.check("1.2.3.4").allowed).toBe(false);
    c.advance(1);
    expect(limiter.check("1.2.3.4")).toEqual({ allowed: true });
  });

  it("counts every IP separately", () => {
    const limiter = new FailureRateLimiter();
    for (let i = 0; i < 5; i++) limiter.recordFailure("a");
    expect(limiter.check("a").allowed).toBe(false);
    expect(limiter.check("b").allowed).toBe(true);
  });

  it("starts a fresh window after the old one elapsed", () => {
    const c = clock();
    const limiter = new FailureRateLimiter({ now: c.now });
    for (let i = 0; i < 4; i++) limiter.recordFailure("a");
    c.advance(15 * MIN);
    limiter.recordFailure("a");
    for (let i = 0; i < 3; i++) limiter.recordFailure("a");
    expect(limiter.check("a").allowed).toBe(true); // 4 failures in the new window
    limiter.recordFailure("a");
    expect(limiter.check("a").allowed).toBe(false);
  });

  it("forgets a key on reset", () => {
    const limiter = new FailureRateLimiter();
    for (let i = 0; i < 5; i++) limiter.recordFailure("a");
    limiter.reset("a");
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.size).toBe(0);
  });

  it("never tracks more than maxKeys keys", () => {
    const c = clock();
    const limiter = new FailureRateLimiter({ maxKeys: 3, now: c.now });
    limiter.recordFailure("old");
    c.advance(16 * MIN);
    limiter.recordFailure("b");
    limiter.recordFailure("c");
    limiter.recordFailure("d"); // full: the expired "old" is dropped first
    expect(limiter.size).toBe(3);
    limiter.recordFailure("e"); // still full of live keys: the oldest goes
    expect(limiter.size).toBe(3);
    expect(limiter.check("e").allowed).toBe(true);
  });
});

describe("createLoginLimiters", () => {
  it("has a per-IP limit of 5 and a global backstop of 50", () => {
    const { perIp, global } = createLoginLimiters();
    for (let i = 0; i < 5; i++) perIp.recordFailure("a");
    expect(perIp.check("a").allowed).toBe(false);
    for (let i = 0; i < 49; i++) global.recordFailure("*");
    expect(global.check("*").allowed).toBe(true);
    global.recordFailure("*");
    expect(global.check("*").allowed).toBe(false);
  });
});

describe("FailureRateLimiter.reserve", () => {
  it("counts at once and gives the slot back once", () => {
    const limiter = new FailureRateLimiter({ now: clock().now });
    const releases = Array.from({ length: 5 }, () => limiter.reserve("a"));
    expect(limiter.check("a").allowed).toBe(false);
    releases[0]!();
    releases[0]!(); // a second call does nothing
    expect(limiter.check("a")).toEqual({ allowed: true });
    limiter.reserve("a");
    expect(limiter.check("a").allowed).toBe(false);
  });

  it("forgets the key when every slot is given back", () => {
    const limiter = new FailureRateLimiter({ now: clock().now });
    limiter.reserve("a")();
    expect(limiter.size).toBe(0);
  });

  it("does not touch a newer window when the slot is given back late", () => {
    const c = clock();
    const limiter = new FailureRateLimiter({ now: c.now });
    const release = limiter.reserve("a");
    c.advance(15 * MIN);
    limiter.recordFailure("a"); // starts a new window
    release();
    for (let i = 0; i < 3; i++) limiter.recordFailure("a");
    expect(limiter.check("a")).toEqual({ allowed: true }); // 4 failures: the new one was kept
    limiter.recordFailure("a");
    expect(limiter.check("a").allowed).toBe(false);
  });
});

describe("clientIp", () => {
  const headers = (values: Record<string, string>) => ({
    get: (name: string) => values[name] ?? null,
  });

  it("uses the last X-Forwarded-For entry (added by the proxy)", () => {
    expect(clientIp(headers({ "x-forwarded-for": "6.6.6.6, 10.0.0.2" }))).toBe("10.0.0.2");
  });
  it("falls back to X-Real-IP, then to 'unknown'", () => {
    expect(clientIp(headers({ "x-real-ip": "10.0.0.9" }))).toBe("10.0.0.9");
    expect(clientIp(headers({}))).toBe("unknown");
    expect(clientIp(headers({ "x-forwarded-for": " " }))).toBe("unknown");
  });
});
