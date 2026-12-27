import { test, expect } from "@playwright/test";
for (const width of [360, 768, 1440])
  test("responsive dashboard " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/dashboard");
    await expect(page.getByText("Monthly spend")).toBeVisible();
    await expect(
      page.getByText("Design", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
    await page.getByText("Subscriptions", { exact: true }).first().click();
    await page.getByLabel("Search", { exact: true }).fill("unmatched123");
    await expect(page.getByText("No matching subscriptions.")).toBeVisible();
    await page.getByLabel("Search", { exact: true }).fill("");
    await page.getByRole("button", { name: "Add subscription" }).click();
    await page.getByLabel("Service", { exact: true }).fill("X".repeat(40));
    await page.getByLabel("Price (USD)").fill("500");
    await page.getByRole("button", { name: "Save subscription" }).click();
    await expect(page.getByText("X".repeat(40))).toBeVisible();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
  });

test("keyboard dialog and empty workspace", async ({ page }) => {
  await page.goto("/dashboard");
  await page.evaluate(() => localStorage.setItem("subtrack.v1", "[]"));
  await page.reload();
  await expect(page.getByText(/No subscriptions yet/)).toBeVisible();
  const add = page.getByRole("button", { name: "Add subscription" });
  await add.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Service", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Category", { exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();
  await expect(page.getByText("$0.00").first()).toBeVisible();
});

test("scrollable modals dismiss on backdrop and discard drafts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 520 });
  await page.goto("/dashboard");
  const settings = page.getByRole("button", { name: "Workspace settings" });
  await settings.click();
  await page.getByRole("button", { name: "NGN", exact: true }).click();
  await expect(page.getByLabel("Monthly budget (NGN)")).toBeVisible();
  await page.mouse.move(170, 250);
  await page.mouse.wheel(0, 500);
  await expect
    .poll(() =>
      page
        .locator("dialog > div")
        .first()
        .evaluate((el) => el.scrollTop),
    )
    .toBeGreaterThan(0);
  await page.mouse.click(3, 100);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await settings.click();
  await expect(page.getByLabel("Monthly budget (USD)")).toHaveValue("200");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Add subscription" }).click();
  await page.getByLabel("Service", { exact: true }).fill("Draft");
  await page.mouse.click(3, 100);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Draft")).toHaveCount(0);
});

test("select a category and billing date on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 630 });
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Add subscription" }).click();
  await page.getByLabel("Category", { exact: true }).click();
  await page.getByRole("option", { name: "Music" }).click();
  await expect(page.locator("input[name=category]")).toHaveValue("Music");
  await page.getByLabel("Billing date", { exact: true }).click();
  await page.getByLabel("Next month").click();
  await page.getByRole("button", { name: /^\d{4}-\d{2}-14$/ }).click();
  await expect(page.locator("input[name=date]")).toHaveValue(/-14$/);
});
