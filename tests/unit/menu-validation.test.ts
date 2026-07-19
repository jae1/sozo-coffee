import { describe, expect, it } from "vitest";
import { createMenuItemSchema, createOrderSchema, updateMenuAvailabilitySchema, updateMenuItemConfigurationSchema } from "@/lib/validation/schemas";
import { createMenuItemId } from "@/lib/menu/manage-menu";

describe("staff menu validation", () => {
  it("accepts a trimmed drink name and dairy setting", () => {
    const parsed = createMenuItemSchema.parse({ displayName: "  Cappuccino  ", usesDairyMilk: true });
    expect(parsed).toEqual({ displayName: "Cappuccino", usesDairyMilk: true });
  });

  it("rejects blank and oversized drink names", () => {
    expect(createMenuItemSchema.safeParse({ displayName: "   ", usesDairyMilk: false }).success).toBe(false);
    expect(createMenuItemSchema.safeParse({ displayName: "x".repeat(41), usesDairyMilk: false }).success).toBe(false);
  });

  it("creates bounded URL-safe identifiers", () => {
    expect(createMenuItemId("Flat White")).toBe("flat-white");
    expect(createMenuItemId("A".repeat(100))).toHaveLength(56);
  });

  it("accepts dynamic menu identifiers for order and availability requests", () => {
    expect(createOrderSchema.safeParse({
      requestId: crypto.randomUUID(),
      identity: { type: "guest", name: "Sam" },
      menuItemId: "seasonal-flat-white",
      temperature: "hot",
      size: "medium",
    }).success).toBe(true);
    expect(updateMenuAvailabilitySchema.safeParse({ id: "seasonal-flat-white", isActive: false }).success).toBe(true);
  });

  it("rejects unsafe identifiers", () => {
    expect(updateMenuAvailabilitySchema.safeParse({ id: "../latte", isActive: true }).success).toBe(false);
  });

  it("validates per-drink defaults against available choices", () => {
    const configuration = {
      id: "cortado",
      displayName: "Cortado",
      usesDairyMilk: true,
      availableSizes: ["small", "medium"],
      defaultSize: "small",
      availableTemperatures: ["hot"],
      defaultTemperature: "hot",
    };
    expect(updateMenuItemConfigurationSchema.safeParse(configuration).success).toBe(true);
    expect(updateMenuItemConfigurationSchema.safeParse({ ...configuration, defaultSize: "large" }).success).toBe(false);
    expect(updateMenuItemConfigurationSchema.safeParse({ ...configuration, availableTemperatures: [] }).success).toBe(false);
  });
});
