import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("portfolio walkthrough " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
    await page.goto("/");
    await expect(
      page.getByText("Monthly spend", { exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Explore demo" }).click();
    await expect(page).toHaveURL(/dashboard/);
    await expect(
      page.getByText("Monthly spend", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("$145.95")).toBeVisible();
    await page.screenshot({
      path: test.info().outputPath("dashboard-" + width + ".png"),
      animations: "disabled",
    });
    await page.getByRole("link", { name: "Renewals", exact: true }).click();
    await expect(page.getByLabel("Search")).toBeVisible();
    await expect(page.locator("main section button").first()).toContainText(
      "Spotify",
    );
    await page.getByRole("link", { name: "Savings", exact: true }).click();
    await expect(page.getByText("Clear selection")).toBeVisible();
    await page.getByText("Spotify").click();
    await page.getByText("Netflix").click();
    await expect(page.getByText(/saved per year/).first()).toContainText(
      "$359.76 saved per year",
    );
    await page.screenshot({
      path: test.info().outputPath("savings-" + width + ".png"),
      animations: "disabled",
    });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(page.getByText("$145.95")).toBeVisible();
  });
}
