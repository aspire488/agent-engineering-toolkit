import { expect, it } from "vitest";
import { cleanTitle } from "./lib";

it("normalises titles", () => {
  expect(cleanTitle("  a \n  b ")).toBe("a b");
  expect(cleanTitle("   ")).toBeNull();
  expect(cleanTitle("x".repeat(300))).toHaveLength(200);
});
