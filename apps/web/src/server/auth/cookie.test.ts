import { describe, expect, it } from "vitest";
import { SESSION_TTL_SECONDS } from "./constants";
import { isSecureRequest, sessionCookieOptions } from "./cookie";

const headers = (values: Record<string, string>) => ({
  get: (name: string) => values[name] ?? null,
});

describe("isSecureRequest", () => {
  it("honours x-forwarded-proto", () => {
    expect(isSecureRequest(headers({ "x-forwarded-proto": "https" }))).toBe(true);
    expect(isSecureRequest(headers({ "x-forwarded-proto": "HTTPS, http" }))).toBe(true);
    expect(isSecureRequest(headers({ "x-forwarded-proto": "http" }), "https://nas.local/")).toBe(
      false,
    );
  });
  it("falls back to the URL scheme", () => {
    expect(isSecureRequest(headers({}), "https://nas.local/")).toBe(true);
    expect(isSecureRequest(headers({}), "http://nas.local/")).toBe(false);
    expect(isSecureRequest(headers({}))).toBe(false);
  });
});

describe("sessionCookieOptions", () => {
  it("is HttpOnly, SameSite=Lax, Path=/, 30 days", () => {
    expect(sessionCookieOptions(true)).toEqual({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: true,
      maxAge: SESSION_TTL_SECONDS,
    });
    expect(sessionCookieOptions(false).secure).toBe(false);
    expect(SESSION_TTL_SECONDS).toBe(2_592_000);
  });
});
