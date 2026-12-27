import { test, expect } from "@playwright/test";
test("dashboard deep links", async ({ page }) => {
  await page.goto("/dashboard");
  for (const name of ["Subscriptions", "Renewals", "Savings"]) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(
      new RegExp("/dashboard/" + name.toLowerCase() + "$"),
    );
    await page.reload();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  }
});
