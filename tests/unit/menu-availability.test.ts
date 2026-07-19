import { describe, expect, it } from "vitest";
import { canDeactivateMenuItem } from "@/lib/menu/manage-menu";

describe("menu availability", () => {
  it("keeps at least one active menu item", () => {
    expect(canDeactivateMenuItem(3)).toBe(true);
    expect(canDeactivateMenuItem(2)).toBe(true);
    expect(canDeactivateMenuItem(1)).toBe(false);
    expect(canDeactivateMenuItem(0)).toBe(false);
  });
});
