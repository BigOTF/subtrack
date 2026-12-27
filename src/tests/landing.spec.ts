import { test, expect } from "@playwright/test";
test("landing opens demo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore demo" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
});

test("interactive preview changes the annual estimate", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Spotify", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "savings" }),
  ).toContainText("$143.88");
});

test("dashboard preview keeps edits local", async ({ page }) => {
  await page.goto("/");
  const preview = page.getByRole("region", {
    name: "Interactive dashboard preview",
  });
  await preview.getByText("View all").click();
  await preview.getByLabel("Search").fill("Spotify");
  await preview.getByText("Spotify").click();
  await page.getByLabel("Price (USD)").fill("25");
  await page.getByText("Save subscription").click();
  await preview.getByRole("button", { name: "Savings" }).click();
  await preview.getByText("Spotify").click();
  await expect(preview).toContainText("$300.00 saved per year");
  await preview.getByText("Reset preview").click();
  await expect(preview).toContainText("$11.99");
  await preview.getByLabel("All renewals").click();
  await expect(preview.getByLabel("Search")).toBeVisible();
  await expect(page).toHaveURL("http://localhost:3000/");
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.startsWith("subtrack.")),
    ),
  ).toEqual([]);
});
test("dashboard preview fits the landing page", async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 1400 });
    await page.goto("/");
    await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
    await page.screenshot({
      path: test.info().outputPath("landing-" + width + ".png"),
      animations: "disabled",
    });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
  }
});
