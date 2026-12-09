import fs from "node:fs";
import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";
import { databaseFilePath, resolveDatabaseUrl } from "./database-url";

/** How long a query waits for a lock before failing with SQLITE_BUSY (milliseconds). */
export const BUSY_TIMEOUT_MS = 5000;

/**
 * Pragmas applied once on the SQLite connection, before the first query:
 * - WAL: readers do not block the writer, and a crash cannot corrupt the file.
 * - busy_timeout: wait instead of failing when the file is locked (for example during a backup).
 * - foreign_keys: SQLite ignores foreign keys unless this is on, for every connection.
 * - synchronous NORMAL: the recommended pairing with WAL.
 */
const STARTUP_PRAGMAS = `
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = ${BUSY_TIMEOUT_MS};
PRAGMA foreign_keys = ON;
PRAGMA synchronous = NORMAL;
`;

class SqliteAdapterFactory extends PrismaBetterSqlite3 {
  override async connect() {
    const adapter = await super.connect();
    await adapter.executeScript(STARTUP_PRAGMAS);
    return adapter;
  }
}

/** Builds a client on the given SQLite URL (default: the one resolved from the environment). */
export function createPrismaClient(url: string = resolveDatabaseUrl()): PrismaClient {
  const file = databaseFilePath(url);
  if (file) fs.mkdirSync(path.dirname(file), { recursive: true });
  const adapter = new SqliteAdapterFactory({ url, timeout: BUSY_TIMEOUT_MS });
  return new PrismaClient({ adapter });
}

// One client per process. In development, hot reloads would otherwise open a new connection each time.
const globalForDb = globalThis as unknown as { __gamifiedLifeDb?: PrismaClient };

/**
 * The shared client, created on first use (never at import time, so `next build` does not touch the
 * database or the /data folder). Pragmas are applied when the connection opens.
 */
export function getDb(): PrismaClient {
  globalForDb.__gamifiedLifeDb ??= createPrismaClient();
  return globalForDb.__gamifiedLifeDb;
}
