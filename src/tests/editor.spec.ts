import { test, expect } from "./member";
test("annual plan survives reload, edits, pause, resume and deletion", async ({
  page,
}) => {
  await page.goto("/dashboard");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const amount = page
    .getByText("Monthly spend", { exact: true })
    .locator("../..")
    .locator(":scope > div")
    .nth(1);
  await expect(amount).toBeVisible();
  const start = Number((await amount.innerText()).slice(1));
  const check = (delta: number) =>
    expect(amount).toHaveText("$" + (start + delta).toFixed(2));
  await click("Add subscription");
  await page.getByLabel("Service", { exact: true }).fill("Spotify Premium");
  await page.getByLabel("Price (USD)").fill("120");
  await expect(
    page.getByRole("dialog").locator("label svg path").first(),
  ).toBeAttached();
  await click("Yearly");
  await click("Save subscription");
  await check(10);
  await page.reload();
  await check(10);
  const edit = () =>
    page
      .getByRole("button", { name: /Spotify Premium/ })
      .first()
      .click();
  await edit();
  await page.getByLabel("Price (USD)").fill("144");
  await click("Save subscription");
  await check(12);
  await edit();
  await click("Pause");
  await click("Save subscription");
  await check(0);
  await edit();
  await click("Resume");
  await click("Save subscription");
  await check(12);
  await edit();
  await click("Delete");
  await click("Confirm deletion");
  await check(0);
  await click("Undo deletion of Spotify Premium");
  await check(12);
});
