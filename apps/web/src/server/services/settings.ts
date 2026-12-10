import type { Db } from "./context";

/** Setting key written by the daily rollover (spec §6, ADR 0001 D6). */
export const LAST_ROLLOVER_KEY = "lastRolloverDay";

export async function getSetting(db: Db, key: string): Promise<unknown> {
  const row = await db.setting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function setSetting(
  db: Db,
  key: string,
  value: string | number | boolean,
): Promise<void> {
  await db.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
}
