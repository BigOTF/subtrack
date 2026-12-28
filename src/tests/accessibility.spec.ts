import { test, expect } from "./member";
import AxeBuilder from "@axe-core/playwright";
test("keyboard and accessibility smoke checks", async ({ page }) => {
  await page.goto("/dashboard");
  await page.locator(".recharts-wrapper").first().waitFor();
  for (const view of ["overview", "payment"]) {
    if (view === "payment") {
      await page.goto("/dashboard/renewals");
      await page.getByRole("button", { name: "Calendar", exact: true }).click();
      await page.getByLabel("Mark paid for Spotify").click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        result.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 15).map((n) => [n.target, n.failureSummary]),
        ]),
        view,
      )
      .toEqual([]);
  }
});
