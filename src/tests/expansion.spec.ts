import { test, expect } from "./member";
import { exportCSV, importCSV } from "../utils/csv";
import { record } from "../utils/insights";
test("CSV quoting and history", () => {
  const p = {
    id: "x",
    name: '=Hello, "World"',
    category: "Other",
    date: "2026-02-28",
    paused: false,
    annual: false,
    price: 200,
    trial: true,
    split: 2,
  };
  const csv = exportCSV([p, p]);
  expect(csv).toContain("'=Hello");
  const plans = importCSV(csv);
  expect(plans[0]).toMatchObject({ ...p, id: plans[0].id });
  expect(() => importCSV(csv.replace("02-28", "02-30"))).toThrow();
  const first = record([], [p], [], new Date(2026, 0, 1));
  const second = record(
    first.plans,
    [{ ...p, price: 250 }],
    first.timeline,
    new Date(2026, 1, 1),
  );
  expect(second.plans[0].history).toHaveLength(2);
  expect(second.timeline.map((s) => s.totals.USD)).toEqual([200, 250]);
});
test("empty workspace imports and edits a shared trial", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Import / export CSV" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "sample.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      exportCSV([
        {
          id: "p",
          name: "Spotify",
          category: "Music",
          price: 12,
          date: "2030-01-01",
          annual: false,
          paused: false,
          trial: true,
          split: 2,
          payment: "Card",
        },
      ]),
    ),
  });
  await page.getByText("Add 1 plan").click();
  await expect(page.getByText("Add 1 plan")).toHaveCount(0);
  await expect(page.getByText("Spotify").first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Spending trends" }),
  ).toBeVisible();
  await page.getByText("12 months").click();
  await expect(page.locator(".recharts-bar-rectangle").first()).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByLabel("Find plan or page").fill("spotify");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Price (USD)")).toHaveValue("24");
  await expect(page.getByText("Official cancellation guide")).toBeVisible();
  await page.getByText("Price history").click();
  await expect(page.getByText("$12.00 / month")).toBeVisible();
  await page.getByLabel("Price (USD)").fill("30");
  await page.getByText("Save subscription").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("$15.00").first()).toBeVisible();
});
