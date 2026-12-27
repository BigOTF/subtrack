import { test, expect } from "@playwright/test";
test("account route handles missing configuration without exposing credentials", async ({
  page,
  request,
}) => {
  await page.goto("/account");
  if (await page.getByText("Sign-in unavailable").count()) {
    expect(
      (await request.get("/api/auth/get-session", { timeout: 60000 })).status(),
    ).toBe(503);
  } else {
    await expect(page.getByLabel("Email")).toBeVisible();
  }
  await page.getByText("Explore demo").click();
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
});

test("no signed-out access to account plans", async ({ page }) => {
  await page.goto("/dashboard?workspace=cloud");
  await expect(page).toHaveURL(/account/);
  await expect(page.getByText("Monthly spend", { exact: true })).toHaveCount(0);
});
for (const path of [
  "/dashboard",
  "/dashboard?workspace=personal",
  "/dashboard?workspace=demo",
  "/dashboard/subscriptions",
  "/onboarding",
])
  test("guests cannot create plans " + path, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/account/);
    await expect(page.getByLabel("Service", { exact: true })).toHaveCount(0);
  });
