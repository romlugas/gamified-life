import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "../test-db";
import {
  countUnread,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./notifications";
import { ctxAt, expectCode, resetGame } from "./testing";

let t: TestDatabase;
beforeAll(() => {
  t = createTestDatabase();
});
afterAll(async () => {
  await t.cleanup();
});
beforeEach(() => resetGame(t.db));

const ctx = () => ctxAt(t.db, "2026-12-09T10:00:00Z");

async function seedNotifications(count: number) {
  // Distinct, increasing creation times: item 0 is the oldest.
  for (let i = 0; i < count; i++) {
    await t.db.notification.create({
      data: { kind: "HABIT", title: `n${i}`, createdAt: new Date(Date.UTC(2026, 11, 9, 8, 0, i)) },
    });
  }
}

describe("notifications", () => {
  it("lists newest first with cursor pagination and the unread count", async () => {
    await seedNotifications(25);
    const first = await listNotifications(ctx());
    expect(first.items).toHaveLength(20);
    expect(first.items[0]!.title).toBe("n24");
    expect(first.unreadCount).toBe(25);
    expect(first.nextCursor).toBe(first.items[19]!.id);

    const second = await listNotifications(ctx(), { cursor: first.nextCursor! });
    expect(second.items.map((n) => n.title)).toEqual(["n4", "n3", "n2", "n1", "n0"]);
    expect(second.nextCursor).toBeNull();

    const small = await listNotifications(ctx(), { limit: 5 });
    expect(small.items).toHaveLength(5);
    expect(small.nextCursor).not.toBeNull();
  });

  it("returns plain serialisable values", async () => {
    await seedNotifications(1);
    const [item] = (await listNotifications(ctx())).items;
    expect(item).toMatchObject({ kind: "HABIT", read: false, readAt: null, exp: 0, gold: 0 });
    expect(typeof item!.createdAt).toBe("string");
    expect(JSON.parse(JSON.stringify(item))).toEqual(item);
  });

  it("marks one notification read, once", async () => {
    await seedNotifications(3);
    const target = (await listNotifications(ctx())).items[1]!;
    const first = await markNotificationRead(ctx(), target.id);
    expect(first.data.unreadCount).toBe(2);
    const stamp = (await t.db.notification.findUniqueOrThrow({ where: { id: target.id } })).readAt;
    expect(stamp).toEqual(ctx().now);
    // Marking it again keeps the first read time and the count.
    const later = ctxAt(t.db, "2026-12-09T12:00:00Z");
    expect((await markNotificationRead(later, target.id)).data.unreadCount).toBe(2);
    expect(
      (await t.db.notification.findUniqueOrThrow({ where: { id: target.id } })).readAt,
    ).toEqual(stamp);
    await expectCode(markNotificationRead(ctx(), "nope"), "NOT_FOUND");
  });

  it("filters unread and marks everything read", async () => {
    await seedNotifications(4);
    const all = (await listNotifications(ctx())).items;
    await markNotificationRead(ctx(), all[0]!.id);
    const unread = await listNotifications(ctx(), { unreadOnly: true });
    expect(unread.items).toHaveLength(3);
    expect(unread.items.every((n) => !n.read)).toBe(true);

    const { data } = await markAllNotificationsRead(ctx());
    expect(data).toEqual({ marked: 3, unreadCount: 0 });
    expect(await countUnread(ctx())).toBe(0);
    expect((await listNotifications(ctx())).items.every((n) => n.read)).toBe(true);
    expect((await markAllNotificationsRead(ctx())).data.marked).toBe(0);
  });

  it("validates the page size", async () => {
    await expectCode(listNotifications(ctx(), { limit: 0 }), "VALIDATION");
    await expectCode(listNotifications(ctx(), { limit: 101 }), "VALIDATION");
  });
});
