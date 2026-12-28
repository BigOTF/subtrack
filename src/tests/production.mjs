import { chromium, expect } from "@playwright/test";
const site = "https://subtrack-tawny.vercel.app";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(30000);
  await page.goto(site);
  await expect(page.getByText("Monthly spend", { exact: true })).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  console.log("PASS mobile preview");
  for (const [path, code] of [
    ["/manifest.webmanifest", 200],
    ["/sw.js", 200],
    ["/opengraph-image", 200],
    ["/sitemap.xml", 200],
    ["/api/cron/renewals", 401],
    ["/api/auth/get-session", 200],
  ]) {
    const r = await page.request.get(site + path);
    console.log(path, r.status());
    expect(r.status()).toBe(code);
    if (path === "/manifest.webmanifest") {
      const manifest = await r.json();
      expect(manifest.start_url).toBe("/dashboard");
      for (const icon of manifest.icons) {
        const image = await page.request.get(new URL(icon.src, site).href);
        expect(image.headers()["content-type"]).toContain("image/png");
      }
    }
  }
  await page.goto(site + "/dashboard");
  await expect(page).toHaveURL(site + "/account");
  await page.getByText("Forgot password?").click();
  await expect(
    page.getByRole("button", { name: "Send reset link" }),
  ).toBeVisible();
  console.log("PASS signed-out routing and recovery screen");
  // No email address is supplied. The expected failure is a missing field, not a blocked origin.
  const probe = await page.request.post(
    site + "/api/auth/request-password-reset",
    { headers: { Origin: site }, data: { redirectTo: site + "/account" } },
  );
  const response = await probe.json();
  expect(response.code).not.toBe("INVALID_REDIRECT_URL");
  expect(probe.status()).toBe(400);
  console.log("PASS recovery origin check");
} finally {
  await browser.close();
}
