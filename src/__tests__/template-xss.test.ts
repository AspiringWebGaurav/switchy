import { describe, expect, it } from "vitest";
import { switchyTemplate } from "@/lib/scripts/template";

describe("switchy.js XSS hardening", () => {
  it("contains HTML escaping and safeUrl protocol guards", () => {
    expect(switchyTemplate).toContain("function escapeHtml(value)");
    expect(switchyTemplate).toContain("function safeUrl(value)");
    expect(switchyTemplate).toContain('parsed.protocol === "http:" || parsed.protocol === "https:"');
    expect(switchyTemplate).toContain('escapeHtml(data.message || "")');
    expect(switchyTemplate).toContain("escapeHtml(data.buttonText)");
    expect(switchyTemplate).toContain("escapeHtml(safeUrl(data.redirect))");
    expect(switchyTemplate).toContain('.replace(/<\\/style/gi, "")');
  });
});
