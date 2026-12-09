import { describe, expect, it } from "vitest";
import { databaseFilePath, resolveDatabaseUrl } from "./database-url";

describe("resolveDatabaseUrl", () => {
  it("defaults to /data/gamified-life.db in production", () => {
    expect(resolveDatabaseUrl({ NODE_ENV: "production" }, "/app")).toBe(
      "file:/data/gamified-life.db",
    );
  });

  it("defaults to ./data/dev.db next to the app in development", () => {
    expect(resolveDatabaseUrl({ NODE_ENV: "development" }, "/repo/apps/web")).toBe(
      "file:/repo/apps/web/data/dev.db",
    );
    expect(resolveDatabaseUrl({}, "/repo/apps/web")).toBe("file:/repo/apps/web/data/dev.db");
  });

  it("lets DATABASE_URL win and resolves relative paths against the base folder", () => {
    expect(
      resolveDatabaseUrl({ DATABASE_URL: "file:./x/a.db", NODE_ENV: "production" }, "/w"),
    ).toBe("file:/w/x/a.db");
    expect(resolveDatabaseUrl({ DATABASE_URL: "file:/abs/b.db" }, "/w")).toBe("file:/abs/b.db");
    expect(resolveDatabaseUrl({ DATABASE_URL: "   " }, "/w")).toBe("file:/w/data/dev.db");
  });

  it("drops query parameters and rejects non-SQLite URLs", () => {
    expect(resolveDatabaseUrl({ DATABASE_URL: "file:/a.db?connection_limit=1" })).toBe(
      "file:/a.db",
    );
    expect(() => resolveDatabaseUrl({ DATABASE_URL: "postgres://x/y" })).toThrow(/SQLite/);
    expect(() => resolveDatabaseUrl({ DATABASE_URL: "file:" })).toThrow(/path/);
  });

  it("extracts the file path", () => {
    expect(databaseFilePath("file:/data/a.db")).toBe("/data/a.db");
    expect(databaseFilePath(":memory:")).toBeNull();
  });
});
