import { test, expect } from "@playwright/test";
test("budget setup and first subscription", async ({ page }) => {
  await page.goto("/onboarding");
  await page.getByLabel("Display name").fill("Kai");
  await page.getByRole("button", { name: "USD" }).click();
  await page.getByLabel("Monthly budget (USD)").fill("180");
  await page.getByText("Continue").click();
  await expect(page.getByText(/budget is/)).toContainText("$180.00");
  await page.getByText("Add first service").click();
  await page.getByLabel("Service", { exact: true }).fill("Gym");
  await page.getByLabel("Price (USD)").fill("28");
  await page.getByText("Save subscription").click();
  await expect(page).toHaveURL(/dashboard$/);
  await expect(page.getByText("Gym").first()).toBeVisible();
  await page.getByRole("link", { name: "Explore demo" }).click();
  await expect(page.getByText("Spotify").first()).toBeVisible();
  await expect(page.getByText("Gym")).toHaveCount(0);
  await page.getByRole("link", { name: "Personal workspace" }).click();
  await expect(page.getByText("Gym").first()).toBeVisible();
  await page.reload();
  await expect(page.getByText("Gym").first()).toBeVisible();
  await page.getByRole("button", { name: "Workspace settings" }).click();
  await page.getByLabel("Display name").fill("Ada");
  await page.getByLabel("Monthly budget (USD)").fill("250");
  await page.getByRole("switch").click();
  await page.getByText("Save settings").click();
  await page.reload();
  await expect(page.getByText(/Ada.*250/)).toBeVisible();
  await page.getByRole("link", { name: "Explore demo" }).click();
  await page.getByRole("button", { name: "Workspace settings" }).click();
  await page.getByText("Reset demo").click();
  await page.getByText("Confirm reset").click();
  await page.getByRole("link", { name: "Personal workspace" }).click();
  await expect(page.getByText("Gym").first()).toBeVisible();
  await expect(page.getByText(/Ada.*250/)).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("subtrack.personal")),
  ).toContain("Gym");
});
