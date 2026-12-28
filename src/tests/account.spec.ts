import { test, expect } from "@playwright/test";
test("account route handles missing configuration without exposing credentials", async ({
  page,
  request,
}) => {
  await page.goto("/account");
  if (await page.getByText("Sign-in unavailable").count()) {
    expect(
      (await request.get("/api/auth/get-session", { timeout: 60000 })).status(),
    ).toBe(503);
  } else {
    await expect(page.getByLabel("Email")).toBeVisible();
  }
  await page.getByText("Explore demo").click();
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
});

test("no signed-out access to account plans", async ({ page }) => {
  await page.goto("/dashboard?workspace=cloud");
  await expect(page).toHaveURL(/account/);
  await expect(page.getByText("Monthly spend", { exact: true })).toHaveCount(0);
});
for (const path of [
  "/dashboard",
  "/dashboard?workspace=personal",
  "/dashboard?workspace=demo",
  "/dashboard/subscriptions",
  "/onboarding",
])
  test("guests cannot create plans " + path, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/account/);
    await expect(page.getByLabel("Service", { exact: true })).toHaveCount(0);
  });

test("recovery links and verification use Neon routes", async ({ page }) => {
  await page.goto("/account");
  test.skip(!!(await page.getByText("Sign-in unavailable").count()));
  for (const [name, submit, path] of [
    ["Forgot password?", "Send reset link", "request-password-reset"],
    [
      "Verify email",
      "Send verification code",
      "email-otp/send-verification-otp",
    ],
  ]) {
    await page.route("**/api/auth/" + path + "*", (r) =>
      r.fulfill({ json: { status: true } }),
    );
    await page.getByText(name, { exact: true }).click();
    await page
      .getByLabel("Email", { exact: true })
      .fill("demo@example.invalid");
    await page.getByRole("button", { name: submit }).click();
    await expect(page.getByRole("status").first()).toContainText(
      /check your email|Check your inbox/,
    );
    if (name === "Verify email") {
      await page.route("**/api/auth/email-otp/verify-email*", (r) =>
        r.fulfill({
          status: 400,
          json: { code: "INVALID_OTP", message: "Invalid code" },
        }),
      );
      await page.getByLabel("Verification code").fill("123456");
      await page
        .getByRole("button", { name: "Verify email", exact: true })
        .click();
      await expect(page.getByText(/invalid or expired/)).toBeVisible();
    }
    await page.getByText("Back to sign in").click();
  }
  await page.route("**/api/auth/reset-password*", (r) =>
    r.fulfill({ json: { status: true } }),
  );
  await page.goto("/account?token=sample");
  await page
    .getByLabel("New password", { exact: true })
    .fill("local-example-1");
  await page.getByLabel("Confirm new password").fill("local-example-2");
  await page.getByRole("button", { name: "Reset password" }).click();
  await expect(page.getByText("The passwords must match.")).toBeVisible();
  await page.getByLabel("Confirm new password").fill("local-example-1");
  await page.getByRole("button", { name: "Reset password" }).click();
  await expect(page.getByText(/Password updated/)).toBeVisible();
});
