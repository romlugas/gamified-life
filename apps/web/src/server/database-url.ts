import path from "node:path";

/** Production default (the Docker volume mounted on /data). */
export const PRODUCTION_DATABASE_URL = "file:/data/gamified-life.db";
/** Development default, relative to apps/web (git-ignored). */
export const DEVELOPMENT_DATABASE_URL = "file:./data/dev.db";

/**
 * Resolves the SQLite URL to `file:<absolute path>`.
 *
 * `DATABASE_URL` wins. Otherwise production uses /data/gamified-life.db and everything else uses
 * ./data/dev.db. Relative paths are resolved against `baseDir` (the apps/web folder when run through
 * the npm scripts), so the Prisma CLI and the app always open the same file.
 */
export function resolveDatabaseUrl(
  env: Record<string, string | undefined> = process.env,
  baseDir: string = process.cwd(),
): string {
  const raw =
    env.DATABASE_URL?.trim() ||
    (env.NODE_ENV === "production" ? PRODUCTION_DATABASE_URL : DEVELOPMENT_DATABASE_URL);
  if (raw === ":memory:" || raw === "file::memory:") return raw;
  if (!raw.startsWith("file:")) {
    throw new Error("DATABASE_URL must be a SQLite URL starting with file:");
  }
  const target = raw.slice("file:".length).split("?")[0];
  if (!target) throw new Error("DATABASE_URL has no file path");
  return `file:${path.resolve(baseDir, target)}`;
}

/** The file path of a `file:` URL, or null for an in-memory database. */
export function databaseFilePath(url: string): string | null {
  if (url === ":memory:" || url === "file::memory:") return null;
  return url.slice("file:".length);
}
