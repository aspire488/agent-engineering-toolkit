import { describe, expect, it } from "vitest";
import { normalizeTitle, normalizeUrl } from "./bookmarks";

describe("normalizeUrl", () => {
  it("adds https and trims", () => expect(normalizeUrl("  example.com/a ")).toBe("https://example.com/a"));
  it("keeps http(s)", () => expect(normalizeUrl("http://example.com")).toBe("http://example.com/"));
  it.each(["", "   ", "javascript:alert(1)", "ftp://example.com", "a b.com", "nodot", "https://"])(
    "rejects %j",
    (v) => expect(normalizeUrl(v)).toBeNull(),
  );
});

describe("normalizeTitle", () => {
  it("collapses whitespace", () => expect(normalizeTitle("  a   b \n c ", "https://x.com")).toBe("a b c"));
  it("falls back to hostname", () => expect(normalizeTitle("  ", "https://x.com/p")).toBe("x.com"));
  it("caps length", () => expect(normalizeTitle("a".repeat(500), "https://x.com")).toHaveLength(200));
});
