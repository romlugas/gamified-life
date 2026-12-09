import { describe, expect, it } from "vitest";
import { DEFAULT_SCRYPT_PARAMS, hashPassword, verifyPassword } from "./password";

const FAST = { N: 1024, r: 8, p: 1 };

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse battery", FAST);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("correct horse batterz", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("salts every hash and stores the parameters with it", async () => {
    const a = await hashPassword("same password", FAST);
    const b = await hashPassword("same password", FAST);
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt$1024$8$1$")).toBe(true);
    expect(a).not.toContain("same password");
  });

  it("uses the default parameters when none are given", async () => {
    const hash = await hashPassword("a password of length");
    expect(hash.startsWith(`scrypt$${DEFAULT_SCRYPT_PARAMS.N}$8$1$`)).toBe(true);
    expect(await verifyPassword("a password of length", hash)).toBe(true);
  });

  it("treats equivalent unicode forms as the same password", async () => {
    const hash = await hashPassword("café-password", FAST);
    expect(await verifyPassword("café-password", hash)).toBe(true);
  });

  it("returns false (does not throw) for a malformed stored hash", async () => {
    for (const bad of [
      "",
      "plain",
      "bcrypt$1$2$3$a$b",
      "scrypt$x$8$1$AAAA$AAAA",
      "scrypt$1024$8$1$$AAAA",
      "scrypt$1024$8$1$AAAA$",
      "scrypt$1000$8$1$AAAA$AAAA", // N is not a power of two: scrypt itself rejects it
    ]) {
      expect(await verifyPassword("whatever", bad)).toBe(false);
    }
  });
});
