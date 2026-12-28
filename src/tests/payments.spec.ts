import { test, expect } from "./member";
test("payments persist, compare and undo without changing a plan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard/renewals");
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await page.getByRole("button", { name: "Mark paid for Spotify" }).click();
  await page.getByLabel("Amount paid (USD)").fill("10");
  await page.getByRole("button", { name: "Save payment" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/dashboard");
  const chart = page
    .locator("section")
    .filter({ has: page.getByText("Spending trends") })
    .last();
  await expect(chart.getByText("$10.00", { exact: true })).toBeVisible();
  await expect(chart.getByText("$135.95 below estimate")).toBeVisible();
  await expect(chart.locator(".recharts-bar-rectangle").first()).toBeVisible();
  await chart.screenshot({ path: test.info().outputPath("payments.png") });
  await page.goto("/dashboard/renewals");
  await page.getByText("Payment history (1)").click();
  await page.getByLabel("Edit payment for Spotify").click();
  await page.getByRole("button", { name: "Undo payment" }).click();
  await expect(page.getByText("Payment history (1)")).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await expect(page.getByLabel("Mark paid for Spotify")).toBeVisible();
  await expect(page.locator("aside").getByText("$11.99").first()).toBeVisible();
});
