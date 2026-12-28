import { test, expect } from "./member";
test("naira budget and dollar charge use automatic CBN rates", async ({
  page,
}) => {
  await page.route("**/api/rates", (route) =>
    route.fulfill({
      json: {
        date: new Date().toISOString().slice(0, 10),
        values: { NGN: 1, USD: 1500, GBP: 1800, EUR: 1600 },
      },
    }),
  );
  await page.goto("/onboarding");
  await page.getByLabel("Service", { exact: true }).fill("Gym");
  await page.getByLabel("Price (NGN)").fill("5000");
  await page.getByText("Save subscription").click();
  await page.getByLabel("Workspace settings").click();
  await page.getByLabel("Monthly budget (NGN)").fill("50000");
  await page.getByText("Save settings").click();
  await expect(page.getByText("₦45,000.00 under budget")).toBeVisible();
  await page.getByRole("button", { name: "Add subscription" }).click();
  await page.getByLabel("Service", { exact: true }).fill("Hosting");
  await page.getByRole("button", { name: "USD", exact: true }).click();
  await page.getByLabel("Price (USD)").fill("10");
  await page.getByText("Save subscription").click();
  await expect(page.getByText("CBN rates")).toBeVisible();
  await page.getByText("Dollar impact").click();
  await expect(page.getByText(/If USD/)).toContainText("15,750.00");
  await page.reload();
  await expect(page.getByText("₦30,000.00 under budget")).toBeVisible();
  await expect(page.getByText("$10.00").first()).toBeVisible();
});

test("catalog suggestions are opt-in, editable and scoped to the bill", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Add subscription" }).click();
  const name = page.getByLabel("Service", { exact: true });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("NGN");
  const price = page.getByLabel("Price (NGN)");
  for (const [service, tier, amount] of [
    ["Spotify Premium", "Individual", "1600"],
    ["Apple iCloud+", "50 GB", "1300"],
    ["GOtv", "Easy", "4000"],
    ["DStv", "Premium", "44500"],
  ]) {
    await name.fill(service);
    await expect(price).toHaveValue("");
    await page
      .getByRole("button", { name: new RegExp("^" + tier + " ") })
      .click();
    await expect(price).toHaveValue(amount);
  }
  await click("Yearly");
  await expect(price).toHaveValue("");
  await expect(page.getByText("Official prices")).toHaveCount(0);
  await click("Monthly");
  await price.fill("8765");
  await name.fill("Spotify");
  await expect(price).toHaveValue("8765");
  await click("GBP");
  await expect(page.getByText("UK", { exact: false }).first()).toBeVisible();
  await expect(page.getByLabel("Price (GBP)")).toHaveValue("");
  await name.fill("Local gym");
  await expect(page.getByText("Official prices")).toHaveCount(0);
});

test("foreign bills stay visible during an outage", async ({ page }) => {
  await page.route("**/api/rates", (r) => r.fulfill({ status: 503 }));
  await page.goto("/dashboard");
  await page.getByLabel("Workspace settings").click();
  await page.getByRole("button", { name: "NGN", exact: true }).click();
  await page.getByText("Save settings").click();
  await expect(page.getByText("Retry")).toBeVisible();
  await expect(page.getByText("$145.95 USD")).toBeVisible();
  await expect(page.getByText("0% used")).toHaveCount(0);
});

test("budget can be skipped", async ({ page }) => {
  await page.goto("/onboarding");
  await page.getByLabel("Service", { exact: true }).fill("Test");
  await page.getByLabel("Price (NGN)").fill("500");
  await page.getByText("Save subscription").click();
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
  await expect(page.getByRole("meter")).toHaveCount(0);
  await expect(page.getByText("Annual estimate")).toBeVisible();
});
