import { test, expect } from "@playwright/test";
for (const path of ["/", "/dashboard"])
  test("sticky header " + path, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await page.goto(path);
    await expect(page.getByText("73%", { exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
    await page.mouse.wheel(0, 600);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(0);
    await expect
      .poll(async () => (await page.locator("header").boundingBox())?.y)
      .toBe(0);
  });
