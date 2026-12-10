"use server";

import type { ListTransactionsInput } from "../services/schemas";
import { listTransactions } from "../services/transactions";
import { runAction } from "./result";

/** One page of the history (the first page is read by the page; this is for "load more" and filters). */
export async function listTransactionsAction(input?: ListTransactionsInput) {
  return runAction(
    async (ctx) => ({ data: await listTransactions(ctx, input ?? {}), events: [] }),
    { revalidate: false },
  );
}
