import { test, expect } from "./member";
for (const width of [390, 1440]) {
  test("portfolio walkthrough " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
    // Synthetic history only in the isolated screenshot workspace.
    const today = new Date();
    const months = Array.from(
      { length: 6 },
      (_, i) => new Date(today.getFullYear(), today.getMonth() - 5 + i, 1),
    );
    const keys = months.map((d) =>
      [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0")].join("-"),
    );
    await page.context().addCookies([
      {
        name: "portfolio",
        value: encodeURIComponent(
          JSON.stringify({
            timeline: keys.map((month, i) => ({
              month,
              totals: { USD: [92, 105, 119, 110, 138, 145.95][i] },
            })),
            payments: keys.map((month, i) => ({
              planId: "sample-" + i,
              name: "Sample payment",
              due: month + "-01",
              paid: month + "-01",
              currency: "USD",
              amount: [85, 108, 142, 99, 128, 116][i],
            })),
          }),
        ),
        url: "http://127.0.0.1:4312",
      },
    ]);
    await page.goto("/dashboard");
    await expect(
      page.getByText("Monthly spend", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("$145.95").first()).toBeVisible();
    await expect(page.locator(".recharts-bar-rectangle").first()).toBeVisible();
    await page.screenshot({
      path: test.info().outputPath("dashboard-" + width + ".png"),
      animations: "disabled",
    });
    await page.getByRole("link", { name: "Renewals", exact: true }).click();
    await expect(page.getByLabel("Search")).toBeVisible();
    await expect(page.locator("main section button").first()).toContainText(
      "Spotify",
    );
    await page.getByRole("link", { name: "Savings", exact: true }).click();
    await expect(page.getByText("Clear selection")).toBeVisible();
    await page.getByText("Spotify").click();
    await page.getByText("Netflix").click();
    await expect(page.getByText(/saved per year/).first()).toContainText(
      "$359.76 saved per year",
    );
    await page.screenshot({
      path: test.info().outputPath("savings-" + width + ".png"),
      animations: "disabled",
    });
    await page.getByLabel("Switch to light mode").click();
    await page.screenshot({
      path: test.info().outputPath("light-" + width + ".png"),
      animations: "disabled",
    });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(page.getByText("$145.95").first()).toBeVisible();
  });
}
