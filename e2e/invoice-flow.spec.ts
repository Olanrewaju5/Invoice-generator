import { expect, test } from "@playwright/test";

test("new user can set up a business and reach invoice preview", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: /set up business/i }).click();
  await page.getByLabel("Business name").fill("Mama Tega Stores");
  await page.getByLabel("Phone").fill("+234 801 234 5678");
  await page.getByRole("button", { name: /save business details/i }).click();

  await page.getByRole("link", { name: /make invoice/i }).click();

  await page.getByLabel("Customer name").fill("Ada Textiles");
  await page.getByRole("button", { name: /save and continue/i }).click();

  await page.getByLabel("Item 1 name").fill("Ankara fabric");
  await page.getByLabel("Item 1 quantity").fill("2");
  await page.getByRole("button", { name: /save and continue/i }).click();

  await page.getByLabel("Ankara fabric unit price").fill("15000");
  await page.getByLabel("Discount").fill("1000");
  await page.getByLabel("Tax rate").fill("7.5");
  await page.getByRole("button", { name: /preview invoice/i }).click();

  await expect(page.getByRole("heading", { name: /your invoice is ready/i })).toBeVisible();
  await expect(page.getByText("₦31,175.00").first()).toBeVisible();
});
