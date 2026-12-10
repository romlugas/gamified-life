// Starts the production build against a throw-away SQLite database (never ./data).
// Used by playwright.config.ts as the webServer command. Requires `npm run build` first.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const port = process.env.E2E_PORT ?? "3100";
const dir = mkdtempSync(path.join(tmpdir(), "gamified-life-e2e-"));
const env = {
  ...process.env,
  NODE_ENV: "production",
  DATABASE_URL: `file:${path.join(dir, "e2e.db")}`,
  PORT: port,
  HOSTNAME: "127.0.0.1",
  TZ: "Europe/Paris",
  NEXT_TELEMETRY_DISABLED: "1",
  CHECKPOINT_DISABLE: "1",
};
delete env.RESET_AUTH;

function run(args) {
  const r = spawnSync("npx", args, { env, stdio: "inherit" });
  if (r.status !== 0) {
    rmSync(dir, { recursive: true, force: true });
    process.exit(r.status ?? 1);
  }
}
run(["prisma", "migrate", "deploy"]);
run(["tsx", "prisma/seed.ts"]);

const server = spawn("npx", ["next", "start", "-p", port, "-H", "127.0.0.1"], { env, stdio: "inherit" });
const stop = () => server.kill("SIGTERM");
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
server.on("exit", (code) => {
  rmSync(dir, { recursive: true, force: true });
  process.exit(code ?? 0);
});
