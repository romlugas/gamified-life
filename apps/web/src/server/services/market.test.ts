import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATAR_ID } from "../seed";
import { createTestDatabase, type TestDatabase } from "../test-db";
import { recomputeTotals } from "./ledger";
import {
  buyMarketItem,
  createMarketItem,
  deleteMarketItem,
  getMarketItem,
  listMarketItems,
  updateMarketItem,
} from "./market";
import { listNotifications } from "./notifications";
import {
  claimCustomReward,
  createCustomReward,
  deleteCustomReward,
  getCustomReward,
  listCustomRewards,
  updateCustomReward,
} from "./rewards";
import { createTask } from "./tasks";
import { ctxAt, errorOf, expectCode, grantGold, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const ctx = () => ctxAt(t.db, "2026-12-10T10:00:00Z");
const avatar = () => t.db.avatar.findUniqueOrThrow({ where: { id: AVATAR_ID } });
const CODE = "PROMO-SECRET-2026";

async function item(input: Partial<Parameters<typeof createMarketItem>[1]> = {}) {
  return (await createMarketItem(ctx(), { name: "Livre audio", price: 300, ...input })).data;
}

describe("Marketplace: purchase", () => {
  it("refuses a purchase with too little Gold and leaves no trace", async () => {
    const book = await item({ discountCode: CODE });
    await grantGold(t.db, 299);
    const rows = await t.db.transaction.count();
    const notifications = await t.db.notification.count();

    // Spec §11: a 300-Gold item with 299 Gold.
    await expectCode(buyMarketItem(ctx(), book.id), "INSUFFICIENT_GOLD");

    expect(await t.db.transaction.count()).toBe(rows);
    expect(await t.db.notification.count()).toBe(notifications);
    expect((await avatar()).gold).toBe(299);
    expect(
      (await t.db.marketItem.findUniqueOrThrow({ where: { id: book.id } })).claimedAt,
    ).toBeNull();
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false });
  });

  it("with exactly the price: spends it, writes one SPEND row and one notification", async () => {
    const book = await item();
    await grantGold(t.db, 300);
    const { data, events } = await buyMarketItem(ctx(), book.id);

    expect(data).toMatchObject({ price: 300, snapshot: { player: { gold: 0 } } });
    expect(data.item).toMatchObject({ purchased: true, claimedAt: "2026-12-10T10:00:00.000Z" });
    expect(events).toEqual([
      { type: "GOLD_SPENT", amount: 300 },
      { type: "ITEM_PURCHASED", kind: "market", itemId: book.id, price: 300 },
    ]);
    const row = await t.db.transaction.findUniqueOrThrow({ where: { id: data.transactionId } });
    expect(row).toMatchObject({
      direction: "SPEND",
      source: "MARKET",
      sourceId: book.id,
      lifeAreaId: null,
      exp: 0,
      gold: -300,
      statPoints: 0,
      label: "Livre audio",
      gameDay: "2026-12-10",
    });
    expect((await avatar()).gold).toBe(0);
    const page = await listNotifications(ctx(), {});
    expect(page.items[0]).toMatchObject({ kind: "PURCHASE", gold: -300, transactionId: row.id });
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false });
  });

  it("a one-off item can be bought once; a repeatable item as often as Gold allows", async () => {
    const once = await item({ name: "Once", price: 10 });
    const often = await item({ name: "Often", price: 10, repeatable: true });
    await grantGold(t.db, 100);

    await buyMarketItem(ctx(), once.id);
    await expectCode(buyMarketItem(ctx(), once.id), "ALREADY_CLAIMED");
    expect((await getMarketItem(ctx(), once.id)).available).toBe(false);
    expect((await avatar()).gold).toBe(90);

    await buyMarketItem(ctx(), often.id);
    await buyMarketItem(ctx(), often.id);
    expect((await getMarketItem(ctx(), often.id)).available).toBe(true);
    expect((await avatar()).gold).toBe(70);
    expect(await t.db.transaction.count({ where: { source: "MARKET" } })).toBe(3);
  });

  it("reports ALREADY_CLAIMED before INSUFFICIENT_GOLD, and refuses unknown items", async () => {
    const once = await item({ price: 50 });
    await grantGold(t.db, 50);
    await buyMarketItem(ctx(), once.id);
    await expectCode(buyMarketItem(ctx(), once.id), "ALREADY_CLAIMED");
    await expectCode(buyMarketItem(ctx(), "nope"), "NOT_FOUND");
  });

  it("buys a free item with no Gold", async () => {
    const free = await item({ price: 0 });
    const { data } = await buyMarketItem(ctx(), free.id);
    expect(data.price).toBe(0);
    expect((await avatar()).gold).toBe(0);
  });

  it("refuses to buy when the balance is negative after a reversal (the player owes Gold)", async () => {
    const free = await item({ price: 0, repeatable: true });
    await grantGold(t.db, -5);
    await expectCode(buyMarketItem(ctx(), free.id), "INSUFFICIENT_GOLD");
  });
});

describe("Marketplace: the discount code", () => {
  it("is never sent before the purchase, by any read or write", async () => {
    const created = await createMarketItem(ctx(), {
      name: "Promo",
      price: 100,
      discountCode: CODE,
    });
    const id = created.data.id;
    const everything = JSON.stringify([
      created,
      await listMarketItems(ctx()),
      await getMarketItem(ctx(), id),
      await updateMarketItem(ctx(), id, { description: "Une remise" }),
      await updateMarketItem(ctx(), id, { discountCode: `${CODE}-2` }),
    ]);
    expect(everything).not.toContain("PROMO-SECRET");
    expect(await getMarketItem(ctx(), id)).toMatchObject({
      hasDiscountCode: true,
      discountCode: null,
      purchased: false,
    });
    // The code is stored, though.
    expect((await t.db.marketItem.findUniqueOrThrow({ where: { id } })).discountCode).toBe(
      `${CODE}-2`,
    );
  });

  it("is returned by the purchase and by the reads that follow, and never in a notification", async () => {
    const promo = await item({ price: 100, discountCode: CODE });
    await grantGold(t.db, 100);
    const { data } = await buyMarketItem(ctx(), promo.id);

    expect(data.item).toMatchObject({ hasDiscountCode: true, discountCode: CODE });
    expect(await getMarketItem(ctx(), promo.id)).toMatchObject({ discountCode: CODE });
    expect((await listMarketItems(ctx()))[0]).toMatchObject({ discountCode: CODE });

    const notifications = JSON.stringify(await listNotifications(ctx(), { limit: 100 }));
    const ledger = JSON.stringify(await t.db.transaction.findMany());
    expect(notifications).not.toContain(CODE);
    expect(ledger).not.toContain(CODE);
  });

  it("an item without a code has none after the purchase either", async () => {
    const plain = await item({ price: 10, discountCode: "" });
    expect(plain.hasDiscountCode).toBe(false);
    await grantGold(t.db, 10);
    const { data } = await buyMarketItem(ctx(), plain.id);
    expect(data.item).toMatchObject({ hasDiscountCode: false, discountCode: null });
  });

  it("the code can be changed or removed (write-only) by an update", async () => {
    const promo = await item({ price: 10, discountCode: CODE });
    expect(
      (await updateMarketItem(ctx(), promo.id, { discountCode: null })).data.hasDiscountCode,
    ).toBe(false);
    expect(
      (await updateMarketItem(ctx(), promo.id, { discountCode: " NEW " })).data.hasDiscountCode,
    ).toBe(true);
    expect(
      (await t.db.marketItem.findUniqueOrThrow({ where: { id: promo.id } })).discountCode,
    ).toBe("NEW");
  });
});

describe("Marketplace: CRUD", () => {
  it("creates with defaults, lists cheapest first, updates and deletes", async () => {
    const pricey = await item({ name: "B", price: 900 });
    const cheap = await item({ name: "A", price: 50 });
    expect(pricey).toMatchObject({
      description: "",
      repeatable: false,
      purchased: false,
      available: true,
    });
    expect((await listMarketItems(ctx())).map((i) => i.id)).toEqual([
      ...(await t.db.marketItem.findMany({ orderBy: { price: "asc" } })).map((i) => i.id),
    ]);
    expect((await listMarketItems(ctx())).slice(0, 1)[0]?.price).toBeLessThanOrEqual(50);
    expect(
      (await updateMarketItem(ctx(), cheap.id, { price: 60, repeatable: true })).data,
    ).toMatchObject({
      price: 60,
      repeatable: true,
    });
    await deleteMarketItem(ctx(), cheap.id);
    await expectCode(getMarketItem(ctx(), cheap.id), "NOT_FOUND");
    await expectCode(deleteMarketItem(ctx(), cheap.id), "NOT_FOUND");
  });

  it("keeps the ledger when an item that was bought is deleted", async () => {
    const book = await item({ price: 10 });
    await grantGold(t.db, 10);
    await buyMarketItem(ctx(), book.id);
    await deleteMarketItem(ctx(), book.id);
    expect(await t.db.transaction.count({ where: { source: "MARKET" } })).toBe(1);
    expect((await avatar()).gold).toBe(0);
  });

  it("validates its input", async () => {
    await expectCode(createMarketItem(ctx(), { name: "", price: 1 }), "VALIDATION");
    await expectCode(createMarketItem(ctx(), { name: "x", price: -1 }), "VALIDATION");
    await expectCode(createMarketItem(ctx(), { name: "x", price: 1.5 }), "VALIDATION");
    await expectCode(createMarketItem(ctx(), { name: "x", price: 1_000_001 }), "VALIDATION");
    await expectCode(
      createMarketItem(ctx(), { name: "x", price: 1, claimedAt: "2026-01-01" } as never),
      "VALIDATION",
    );
    const promo = await item();
    await expectCode(updateMarketItem(ctx(), promo.id, {}), "VALIDATION");
    await expectCode(updateMarketItem(ctx(), "nope", { name: "x" }), "NOT_FOUND");
    const error = await errorOf(createMarketItem(ctx(), { name: "", price: -1 }));
    expect(Object.keys(error.fieldErrors ?? {}).sort()).toEqual(["name", "price"]);
  });

  it("starts with the seeded samples (one-off, not bought, no code)", async () => {
    const items = await listMarketItems(ctx());
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items.every((i) => !i.purchased && i.discountCode === null && !i.repeatable)).toBe(true);
  });
});

describe("Custom Rewards", () => {
  it("lists the claim count with one grouped query and spends the price on a claim", async () => {
    const coffee = (await createCustomReward(ctx(), { name: "Café", price: 20, icon: "☕" })).data;
    const series = (await createCustomReward(ctx(), { name: "Série", price: 50 })).data;
    expect(coffee).toMatchObject({ repeatable: true, claimCount: 0, available: true });
    await grantGold(t.db, 200);

    await claimCustomReward(ctx(), coffee.id);
    const second = await claimCustomReward(ctx(), coffee.id);
    await claimCustomReward(ctx(), series.id);
    expect(second.data).toMatchObject({ price: 20, reward: { claimCount: 2 } });
    expect(second.events).toEqual([
      { type: "GOLD_SPENT", amount: 20 },
      { type: "ITEM_PURCHASED", kind: "reward", itemId: coffee.id, price: 20 },
    ]);

    const counts = new Map((await listCustomRewards(ctx())).map((r) => [r.id, r.claimCount]));
    expect(counts.get(coffee.id)).toBe(2);
    expect(counts.get(series.id)).toBe(1);
    expect(await getCustomReward(ctx(), coffee.id)).toMatchObject({ claimCount: 2 });
    expect((await avatar()).gold).toBe(200 - 20 - 20 - 50);
    const row = await t.db.transaction.findUniqueOrThrow({
      where: { id: second.data.transactionId },
    });
    expect(row).toMatchObject({
      direction: "SPEND",
      source: "REWARD",
      sourceId: coffee.id,
      gold: -20,
    });
    expect(await t.db.notification.count({ where: { kind: "REWARD" } })).toBe(3);
    expect(await recomputeTotals(ctx())).toMatchObject({ avatarChanged: false });
  });

  it("refuses a claim with too little Gold and leaves no row", async () => {
    const reward = (await createCustomReward(ctx(), { name: "Cinéma", price: 100 })).data;
    await grantGold(t.db, 99);
    const rows = await t.db.transaction.count();
    await expectCode(claimCustomReward(ctx(), reward.id), "INSUFFICIENT_GOLD");
    expect(await t.db.transaction.count()).toBe(rows);
    expect((await avatar()).gold).toBe(99);
    expect(await t.db.notification.count({ where: { kind: "REWARD" } })).toBe(0);
    expect((await getCustomReward(ctx(), reward.id)).claimCount).toBe(0);
  });

  it("a one-off reward can be claimed once", async () => {
    const once = (await createCustomReward(ctx(), { name: "Voyage", price: 10, repeatable: false }))
      .data;
    await grantGold(t.db, 100);
    await claimCustomReward(ctx(), once.id);
    await expectCode(claimCustomReward(ctx(), once.id), "ALREADY_CLAIMED");
    expect((await getCustomReward(ctx(), once.id)).available).toBe(false);
    expect((await avatar()).gold).toBe(90);
  });

  it("CRUD: update, delete unlinks the tasks and keeps the ledger", async () => {
    const reward = (await createCustomReward(ctx(), { name: "Glace", price: 10 })).data;
    expect(
      (await updateCustomReward(ctx(), reward.id, { price: 15, icon: "🍦" })).data,
    ).toMatchObject({
      price: 15,
      icon: "🍦",
    });
    const task = (await createTask(ctx(), { title: "t", customRewardId: reward.id })).data;
    expect(task.customRewardId).toBe(reward.id);
    await grantGold(t.db, 15);
    await claimCustomReward(ctx(), reward.id);
    await deleteCustomReward(ctx(), reward.id);
    expect(
      (await t.db.task.findUniqueOrThrow({ where: { id: task.id } })).customRewardId,
    ).toBeNull();
    expect(await t.db.transaction.count({ where: { source: "REWARD" } })).toBe(1);
    await expectCode(claimCustomReward(ctx(), reward.id), "NOT_FOUND");
    await expectCode(updateCustomReward(ctx(), reward.id, { price: 1 }), "NOT_FOUND");
    await expectCode(createCustomReward(ctx(), { name: "x", price: -5 }), "VALIDATION");
    await expectCode(updateCustomReward(ctx(), "nope", {}), "VALIDATION");
  });
});
