import env from "@next/env";
import { chromium, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
env.loadEnvConfig(process.cwd());
if (!process.argv.includes("--create-test-users"))
  throw Error("Explicit opt-in required");
const origin = "http://localhost:3000";
const base = process.env.GMAIL_USER.trim().split("@");
if (base[1] !== "gmail.com") throw Error("Expected Gmail");
const run = randomBytes(5).toString("hex");
const browser = await chromium.launch({ channel: "msedge" });
let step = "start";
try {
  const pages = [];
  for (const letter of ["A", "B"]) {
    step = "open account " + letter;
    const page = await browser.newPage();
    page.setDefaultTimeout(60000);
    pages.push(page);
    await page.goto(origin + "/account");
    const email =
      base[0].split("+")[0] + "+subtrack" + run + letter + "@gmail.com";
    const password = randomBytes(20).toString("hex") + "aB1!";
    step = "register " + letter;
    const response = await page.evaluate(
      async ({ email, password, letter }) => {
        const result = await fetch("/api/auth/sign-up/email", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            name: "Isolation " + letter,
            callbackURL: location.origin + "/dashboard",
          }),
        });
        const body = await result.json().catch(() => ({}));
        return {
          status: result.status,
          code: body.code,
          session: !!body.token,
        };
      },
      { email, password, letter },
    );
    console.log(letter, response);
    if (!response.session) throw Error("Registration requires attention");
    step = "first bill " + letter;
    await page.goto(origin + "/dashboard");
    await page
      .getByLabel("Service", { exact: true })
      .fill("Test plan " + letter);
    await page.getByLabel("Price (NGN)").fill("100");
    await page.getByText("Save subscription").click();
    await page
      .getByText("Test plan " + letter)
      .first()
      .waitFor();
  }
  for (const [i, page] of pages.entries()) {
    step = "check owner " + i;
    await page.reload();
    await page
      .getByText("Test plan " + (i ? "B" : "A"))
      .first()
      .waitFor();
    await expect(page.getByText("Test plan " + (i ? "A" : "B"))).toHaveCount(0);
    console.log("PASS isolated workspace", i + 1);
  }
  for (const page of pages) {
    step = "remove test bill and sign out";
    await page
      .getByText(/^Test plan/)
      .first()
      .click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByText("Confirm deletion").click();
    await page.locator("dialog").waitFor({ state: "detached" });
    await page.getByLabel("Account", { exact: true }).click();
    await page.getByText("Sign out").click();
    await page.waitForURL(origin + "/");
  }
  console.log("Test plans removed and sessions signed out");
} catch (err) {
  console.log("Stopped at", step, err.name);
  process.exitCode = 1;
} finally {
  await browser.close();
}
