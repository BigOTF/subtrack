import { test, expect } from "@playwright/test";
test("landing opens demo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore demo" }).click();
  await expect(page.getByText("Monthly spend")).toBeVisible();
});

test("interactive preview changes the annual estimate", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Spotify" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "savings" }),
  ).toContainText("$143.88");
});

test("renewal preview updates without overflow", async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/");
    const preview = page.getByRole("region", {
      name: "Sample upcoming renewals",
    });
    await expect(preview).toContainText("$45.98");
    await preview.getByRole("button", { name: "14 days" }).click();
    await expect(preview).toContainText("$191.96");
    await page.screenshot({
      path: test.info().outputPath("landing-" + width + ".png"),
      animations: "disabled",
    });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
  }
});
