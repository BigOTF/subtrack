import { test, expect } from "./member";
test("first bill before dashboard and account menu", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByLabel("Service", { exact: true })).toBeFocused();
  await expect(page.getByText("Monthly spend")).toHaveCount(0);
  await page.getByLabel("Service", { exact: true }).fill("Gym");
  await page.getByLabel("Price (NGN)").fill("400");
  await page.getByText("Save subscription").click();
  await expect(page.getByText("Monthly spend")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Gym").first()).toBeVisible();
  await expect(page.getByText("Save to account")).toHaveCount(0);
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByText("Account details").click();
  await expect(page.getByLabel("Display name")).toHaveValue("Demo");
  await expect(page.getByLabel("Current password")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByLabel("Account", { exact: true }).click();
  await page.route("**/api/auth/sign-out*", (route) =>
    route.fulfill({ json: { success: true } }),
  );
  await page.getByText("Sign out").click();
  await expect(page).toHaveURL(/\/$/);
});
