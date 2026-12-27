import { test, expect } from "@playwright/test";
test("landing opens demo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore demo" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
});

test("workspace guide answers questions and opens onboarding", async ({
  page,
}) => {
  await page.goto("/");
  const guide = page.getByRole("region", { name: /Make it yours/ });
  const bank = guide.getByRole("button", { name: /connect my bank/ });
  await bank.click();
  await expect(bank).toHaveAttribute("aria-expanded", "true");
  await expect(guide.getByText(/No. You enter/)).toBeVisible();
  await expect(
    guide.getByRole("button", { name: /first subscription/ }),
  ).toHaveAttribute("aria-expanded", "false");
  await guide.getByRole("link", { name: "Open my workspace" }).click();
  await expect(page).toHaveURL(/onboarding/);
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
    await expect(
      page.getByText("Monthly spend", { exact: true }),
    ).toBeVisible();
    await page.screenshot({
      path: test.info().outputPath("landing-" + width + ".png"),
      animations: "disabled",
    });
    await page
      .locator("#how")
      .screenshot({
        path: test.info().outputPath("guide-" + width + ".png"),
        animations: "disabled",
      });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
  }
});
