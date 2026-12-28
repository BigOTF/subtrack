import { test, expect } from "./member";
test("header alerts, trend selection and monthly forecast", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  const bell = page
    .getByRole("banner")
    .getByRole("button", { name: "Notifications" });
  await bell.click();
  await expect(
    page.getByRole("heading", { name: "Notifications" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bell).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("header [title]")).toHaveCount(0);
  await page.getByText("12 months").click();
  await expect(page.locator(".recharts-bar-rectangle").first()).toBeVisible();
  await page.getByText("Spending trends").scrollIntoViewIfNeeded();
  await page
    .locator("section")
    .filter({ has: page.getByText("Spending trends") })
    .last()
    .screenshot({ path: test.info().outputPath("trend.png") });
  await page.getByRole("link", { name: "Renewals", exact: true }).click();
  await expect(page).toHaveURL(/renewals$/, { timeout: 45000 });
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  const card = page
    .locator("section")
    .filter({ has: page.getByText("Projected cash flow") })
    .last();
  await expect(card.locator(".recharts-bar-rectangle").first()).toBeVisible();
  await card.screenshot({ path: test.info().outputPath("forecast.png") });
  const next = await card.getByRole("button").nth(1).getAttribute("aria-label");
  await card.getByRole("button").nth(1).click();
  await expect(card.getByRole("button").first()).toHaveAttribute(
    "aria-label",
    next!,
  );
});
