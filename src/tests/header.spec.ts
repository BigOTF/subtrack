import { test, expect } from "./member";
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

test("theme survives reload", async ({ page }) => {
  await page.goto("/dashboard");
  const shell = page.locator("[data-light]");
  await expect(shell).toHaveCSS("background-color", "rgb(9, 10, 12)");
  await page.getByLabel("Switch to light mode").click();
  await page.reload();
  await expect(shell).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.getByLabel("Switch to dark mode").click();
  await expect(shell).toHaveCSS("background-color", "rgb(9, 10, 12)");
});
