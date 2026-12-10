/**
 * Runs once when the Next.js server starts (Node.js runtime only).
 * - Password recovery: `RESET_AUTH=true` removes the account and sessions (ADR 0001 D5).
 * - The daily rollover job: a catch-up run now, then a timer to each day boundary (ADR 0001 D6).
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ getDb }, { resetAuthIfRequested }, { startRolloverScheduler }] = await Promise.all([
    import("./server/db"),
    import("./server/auth/service"),
    import("./server/jobs/rollover-scheduler"),
  ]);
  await resetAuthIfRequested(getDb());

  // Development hot reloads call register() again: keep a single timer per process.
  const globalForJob = globalThis as unknown as { __gamifiedLifeRollover?: { stop(): void } };
  globalForJob.__gamifiedLifeRollover?.stop();
  globalForJob.__gamifiedLifeRollover = startRolloverScheduler(getDb);
}
