import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "./proxy";

const request = (path: string, init: { cookie?: string; headers?: Record<string, string> } = {}) =>
  new NextRequest(`http://nas.local:3000${path}`, {
    headers: { ...(init.cookie ? { cookie: `gl_session=${init.cookie}` } : {}), ...init.headers },
  });

describe("proxy", () => {
  it("redirects a page request without a cookie to /login on the host the browser used", () => {
    const response = proxy(request("/habits"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://nas.local:3000/login");
  });

  it("answers 401 JSON to an API request without a cookie", async () => {
    const response = proxy(request("/api/anything"));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Authentication required" });
  });

  it("lets /login and /setup through without a cookie", () => {
    for (const path of ["/login", "/setup"]) {
      const response = proxy(request(path));
      expect(response.status).toBe(200);
      expect(response.headers.get("set-cookie")).toBeNull();
    }
  });

  it("lets a request with a cookie through and renews the cookie lifetime", () => {
    const response = proxy(request("/habits", { cookie: "a".repeat(43) }));
    expect(response.status).toBe(200);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`gl_session=${"a".repeat(43)}`);
    expect(setCookie).toContain("Max-Age=2592000");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=lax");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).not.toContain("Secure");
  });

  it("marks the cookie Secure behind an HTTPS proxy", () => {
    const response = proxy(
      request("/", { cookie: "a".repeat(43), headers: { "x-forwarded-proto": "https" } }),
    );
    expect(response.headers.get("set-cookie")).toContain("Secure");
  });

  it("does not touch the cookie on POST requests (server actions set or delete it themselves)", () => {
    const post = new NextRequest("http://nas.local:3000/", {
      method: "POST",
      headers: { cookie: `gl_session=${"a".repeat(43)}` },
    });
    expect(proxy(post).headers.get("set-cookie")).toBeNull();
  });

  it("excludes the health check and static files from the matcher", () => {
    const pattern = new RegExp(`^${config.matcher[0]}$`);
    for (const path of [
      "/api/health",
      "/_next/static/chunk.js",
      "/illustrations/scenes/classic/hub.webp",
      "/favicon.ico",
      "/x/file.png",
    ]) {
      expect(pattern.test(path), path).toBe(false);
    }
    for (const path of ["/", "/login", "/habits", "/api/other"]) {
      expect(pattern.test(path), path).toBe(true);
    }
  });
});
