import { deflateSync } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import { login, t } from "./helpers";

test.describe.configure({ mode: "serial" });

// Style des avatars (ADR 0004). No real sprite is needed: the chibi URL is answered by the test with a
// 64 x 96 RGBA picture, or refused to exercise the fallback to the painted avatar.

const CHIBI = "**/illustrations/avatars-chibi/**";

function crc32(buf: Buffer): number {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/** A 64 x 96 RGBA PNG (test sprite: opaque body, transparent corners). */
function testSprite(): Buffer {
  const w = 64;
  const h = 96;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    const row = y * (w * 4 + 1);
    for (let x = 0; x < w; x++) {
      const inside = x > 8 && x < 56 && y > 4 && y < 92;
      raw.set(inside ? [200, 60, 160, 255] : [0, 0, 0, 0], row + 1 + x * 4);
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

async function serveSprite(page: Page) {
  const body = testSprite();
  await page.route(CHIBI, (route) => route.fulfill({ status: 200, contentType: "image/png", body }));
}

const hero = (page: Page) => page.locator('.avatar-figure[data-size="hero"]');

test("on a fresh game the avatars are the current ones, and the setting says so", async ({ page }) => {
  await login(page);
  await expect(page.locator("html")).toHaveAttribute("data-avatar-style", "illustrated");
  await expect(hero(page).locator("img")).toHaveAttribute("src", /\/illustrations\/avatars\//);
  await page.goto("/settings#avatar");
  const group = page.getByRole("group", { name: t("settings.avatarStyle") });
  await expect(group.getByRole("radio", { name: t("settings.avatarStyle.illustrated") })).toBeChecked();
  await expect(group.getByRole("radio", { name: t("settings.avatarStyle.chibi") })).not.toBeChecked();
});

test("choosing chibi switches every avatar at once, without reload, and survives reload and a new login", async ({ page, browser }) => {
  await serveSprite(page);
  await login(page);
  await page.goto("/settings#avatar");
  await page.evaluate(() => { (window as unknown as { __noReload: boolean }).__noReload = true; });
  const group = page.getByRole("group", { name: t("settings.avatarStyle") });
  await group.getByRole("radio", { name: t("settings.avatarStyle.chibi") }).check({ force: true });

  await expect(page.locator("html")).toHaveAttribute("data-avatar-style", "chibi");
  expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);
  // The portrait and the thumbnail now load the sprite, drawn with hard pixels.
  const portrait = page.locator('.avatar-figure[data-size="portrait"] img').first();
  await expect(portrait).toHaveAttribute("src", /\/illustrations\/avatars-chibi\//);
  await expect(portrait).toHaveCSS("image-rendering", "pixelated");

  // Saved: still chibi after a reload and from another browser session.
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-avatar-style", "chibi");
  await expect(page.getByRole("group", { name: t("settings.avatarStyle") }).getByRole("radio", { name: t("settings.avatarStyle.chibi") })).toBeChecked();
  const other = await browser.newContext();
  const fresh = await other.newPage();
  await serveSprite(fresh);
  await login(fresh);
  await expect(fresh.locator("html")).toHaveAttribute("data-avatar-style", "chibi");
  // Dashboard hero: whole multiple of 96 px (desktop 384), breathing off, 2:3 kept.
  await expect(hero(fresh).locator("img")).toHaveAttribute("src", /\/illustrations\/avatars-chibi\//);
  const box = await hero(fresh).boundingBox();
  expect(box?.height).toBe(384);
  expect(box?.width).toBe(256);
  await expect(hero(fresh)).not.toHaveAttribute("data-idle", "true");
  await other.close();
});

test("a missing sprite falls back to the current avatar, never an empty frame", async ({ page }) => {
  await page.route(CHIBI, (route) => route.fulfill({ status: 404, body: "" }));
  await login(page);
  await expect(page.locator("html")).toHaveAttribute("data-avatar-style", "chibi");
  const img = hero(page).locator("img");
  await expect(img).toHaveAttribute("src", /\/illustrations\/avatars\/(?!.*chibi)/);
  await expect(img).toHaveAttribute("data-loaded", "true");
  await expect(hero(page).getByTestId("avatar-missing")).toHaveCount(0);
  await expect(img).not.toHaveCSS("image-rendering", "pixelated");
});

test("back to the current avatars", async ({ page }) => {
  await login(page);
  await page.goto("/settings#avatar");
  const group = page.getByRole("group", { name: t("settings.avatarStyle") });
  await group.getByRole("radio", { name: t("settings.avatarStyle.illustrated") }).check({ force: true });
  await expect(page.locator("html")).toHaveAttribute("data-avatar-style", "illustrated");
  await page.reload();
  await expect(group.getByRole("radio", { name: t("settings.avatarStyle.illustrated") })).toBeChecked();
});
