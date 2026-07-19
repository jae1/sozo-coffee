import { test, expect } from "@playwright/test";

const baristaEmail = process.env.E2E_BARISTA_EMAIL;
const baristaPassword = process.env.E2E_BARISTA_PASSWORD;

test.describe('Barista Queue', () => {
  test("redirects signed-out visitors away from the barista board", async ({ page }) => {
    await page.goto("/barista");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("shows menu management to an authenticated barista", async ({ page }) => {
    test.skip(!baristaEmail || !baristaPassword, "Set E2E_BARISTA_EMAIL and E2E_BARISTA_PASSWORD to exercise barista menu access.");

    await page.goto("/");
    await page.getByLabel("Email").fill(baristaEmail!);
    await page.getByLabel("Password").fill(baristaPassword!);
    await page.locator("form").getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/barista$/);

    await expect(page.getByRole("heading", { name: "Menu management" })).toBeVisible();
    await page.getByRole("button", { name: "Manage menu" }).click();
    await expect(page.getByRole("button", { name: "Add drink" })).toBeVisible();
  });
});
