import { test, expect } from "@playwright/test";
test("account route supports local mode without exposing credentials", async ({
  page,
  request,
}) => {
  await page.goto("/account");
  if (await page.getByText("Local mode").count()) {
    expect((await request.get("/api/auth/get-session",{timeout:60000})).status()).toBe(503);
  } else {
    await expect(page.getByLabel("Email")).toBeVisible();
  }
  await page.getByText("Explore demo").click();
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
});
