import { describe, expect, it } from "vitest";
import { createOrderSchema, pinSchema, updateSizeNameSchema } from "@/lib/validation/schemas";

describe("validation", () => {
  it("accepts a guest order", () => {
    expect(
      createOrderSchema.safeParse({
        requestId: crypto.randomUUID(),
        identity: { type: "guest", name: "Sam" },
        menuItemId: "latte",
        temperature: "iced",
        size: "large",
      }).success,
    ).toBe(true);
  });

  it("accepts only small, medium, or large drink sizes", () => {
    const baseOrder = {
      requestId: crypto.randomUUID(),
      identity: { type: "guest" as const, name: "Sam" },
      menuItemId: "latte",
      temperature: "iced" as const,
    };
    expect(createOrderSchema.safeParse({ ...baseOrder, size: "small" }).success).toBe(true);
    expect(createOrderSchema.safeParse({ ...baseOrder, size: "medium" }).success).toBe(true);
    expect(createOrderSchema.safeParse({ ...baseOrder, size: "large" }).success).toBe(true);
    expect(createOrderSchema.safeParse({ ...baseOrder, size: "extra-large" }).success).toBe(false);
  });

  it("validates administrator-editable size names", () => {
    expect(updateSizeNameSchema.parse({ id: "large", displayName: "  Big  " })).toEqual({ id: "large", displayName: "Big" });
    expect(updateSizeNameSchema.safeParse({ id: "large", displayName: "   " }).success).toBe(false);
    expect(updateSizeNameSchema.safeParse({ id: "extra-large", displayName: "Big" }).success).toBe(false);
  });

  it("requires exactly four PIN digits", () => {
    expect(pinSchema.safeParse({ pin: "1234" }).success).toBe(true);
    expect(pinSchema.safeParse({ pin: "12ab" }).success).toBe(false);
  });
});
