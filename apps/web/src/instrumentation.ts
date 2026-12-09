/**
 * Runs once when the Next.js server starts (Node.js runtime only).
 * Password recovery: `RESET_AUTH=true` removes the account and sessions (ADR 0001 D5).
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ getDb }, { resetAuthIfRequested }] = await Promise.all([
    import("./server/db"),
    import("./server/auth/service"),
  ]);
  await resetAuthIfRequested(getDb());
}
