import { describe, expect, it } from "vitest";
import { BUILTIN_TEMPLATES } from "@/types/template";

describe("built-in template library", () => {
  it("ships 104+ unique, responsive templates with required placeholders", () => {
    expect(BUILTIN_TEMPLATES.length).toBeGreaterThanOrEqual(104);

    const ids = new Set<string>();
    for (const tpl of BUILTIN_TEMPLATES) {
      expect(ids.has(tpl.id), `Duplicate template id: ${tpl.id}`).toBe(false);
      ids.add(tpl.id);
      expect(tpl.name.length).toBeGreaterThan(0);
      expect(tpl.description.length).toBeGreaterThan(0);
      expect(tpl.preview.length).toBeGreaterThan(0);
      expect(tpl.html).toContain("{{TITLE}}");
      expect(tpl.html).toContain("{{MESSAGE}}");
      expect(tpl.html).toContain("{{MODE_LABEL}}");
      expect(tpl.css.length).toBeGreaterThan(40);
    }
  });
});
