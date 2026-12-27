import { test, expect } from "@playwright/test";
test("selecting everything projects zero and clear keeps plans", async ({
  page,
}) => {
  await page.goto("/dashboard/savings");
  const rows = page.locator("main button[aria-pressed]");
  await expect(rows).toHaveCount(8);
  for (const row of await rows.all()) await row.click();
  await expect(page.getByText(/remaining per month/).first()).toContainText(
    "$0.00 remaining per month",
  );
  await page.getByText("Clear selection").click();
  await expect(page.getByText("$0.00 / month")).toBeVisible();
  await page.reload();
  await expect(rows).toHaveCount(8);
});
test("calendar month switching and scheduled payments", async ({ page }) => {
  await page.goto("/dashboard/renewals");
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await page.getByLabel("Next month").click();
  await expect(page.getByText("Projected cash flow")).toBeVisible();
  await page
    .getByRole("button", { name: /, [1-9]\d* scheduled/ })
    .first()
    .click();
  await expect(page.locator("aside button").first()).toBeVisible();
  await page.getByLabel("Previous month").click();
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.getByLabel("Search")).toBeVisible();
});
