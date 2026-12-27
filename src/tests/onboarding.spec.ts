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

test("first bill keeps a draft after a failed save without a banner", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await page.getByLabel("Service", { exact: true }).fill("Gym");
  await page.getByLabel("Price (NGN)").fill("400");
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/dashboard",
    async (route) => {
      await pending;
      await route.fulfill({
        status: 500,
        contentType: "text/plain",
        body: "Internal error",
      });
    },
    { times: 1 },
  );
  const dialog = page.locator("dialog");
  await page.getByText("Save subscription").click();
  try {
    await expect(dialog.locator("button[aria-busy=true] svg")).toBeVisible();
    await expect(dialog).not.toContainText("Saving...");
  } finally {
    release();
  }
  await expect(dialog.getByRole("alert")).toContainText("Please try again");
  await expect(dialog).not.toContainText("Internal error");
  await expect(page.getByLabel("Service", { exact: true })).toHaveValue("Gym");
  await page.getByText("Save subscription").click();
  await expect(page.getByText("Monthly spend")).toBeVisible();
});
