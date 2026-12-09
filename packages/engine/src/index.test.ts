import { describe, expect, it } from "vitest";
import { ENGINE_NAME } from "./index";

describe("engine", () => {
  it("exposes its name", () => {
    expect(ENGINE_NAME).toBe("Gamified Life engine");
  });
});
