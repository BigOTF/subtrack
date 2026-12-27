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
