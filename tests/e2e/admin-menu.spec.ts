import { expect, test } from "@playwright/test";

const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;

test.describe("Admin menu management", () => {
  test("rejects menu mutations from a signed-out visitor", async ({ request }) => {
    const response = await request.post("/api/staff/menu", {
      data: { displayName: "Unauthorized drink", usesDairyMilk: false },
    });

    expect(response.status()).toBe(403);

    const sizeResponse = await request.patch("/api/admin/sizes", {
      data: { id: "large", displayName: "Big" },
    });
    expect(sizeResponse.status()).toBe(403);
  });

  test("allows an admin to add and disable a menu item", async ({ page }, testInfo) => {
    test.skip(!adminEmail || !adminPassword, "Set the sole admin credentials to run this mutation test.");
    await page.goto("/");
    await page.getByLabel("Email").fill(adminEmail!);
    await page.getByLabel("Password").fill(adminPassword!);
    await page.locator("form").getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/(account|admin)$/);
    await page.goto("/admin");

    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Menu management" })).toBeVisible();

    const drinkName = `Test drink ${testInfo.project.name} ${Date.now()}`;
    await page.getByLabel("Drink name").fill(drinkName);
    await page.getByRole("button", { name: "Add drink" }).click();
    await expect(page.getByText(`${drinkName} was added to the menu.`)).toBeVisible();

    const item = page.locator(".menu-management__item").filter({ hasText: drinkName });
    await expect(item).toBeVisible();
    const drinkId = await item.getAttribute("data-menu-id");
    expect(drinkId).toBeTruthy();
    await item.getByRole("button", { name: `Make ${drinkName} unavailable` }).click();
    await expect(page.getByText(`${drinkName} is now unavailable.`)).toBeVisible();

    const sizeId = testInfo.project.name === "mobile" ? "large" : "small";
    const originalSizeName = sizeId === "large" ? "Large" : "Small";
    const renamedSize = `${testInfo.project.name === "mobile" ? "M" : "C"} Big ${Date.now() % 100000}`;
    const sizeForm = page.getByLabel(`${sizeId} size name`).locator("..").locator("..");
    await page.getByLabel(`${sizeId} size name`).fill(renamedSize);
    await sizeForm.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText(`${renamedSize} was saved.`)).toBeVisible();

    await page.request.post("/api/barista/sessions");
    await page.goto("/order");
    await page.locator(".drink-card").first().click();
    await page.getByRole("button", { name: renamedSize, exact: true }).click();
    await page.getByRole("button", { name: "Add to order" }).click();
    await expect(page.locator(".cart-panel").getByText(new RegExp(`^${renamedSize} ·`))).toBeVisible();

    const restoreResponse = await page.request.patch("/api/admin/sizes", {
      data: { id: sizeId, displayName: originalSizeName },
    });
    expect(restoreResponse.ok()).toBe(true);

    const removeResponse = await page.request.delete("/api/staff/menu", {
      data: { id: drinkId },
    });
    expect(removeResponse.ok()).toBe(true);
  });
});
