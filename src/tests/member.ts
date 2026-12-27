import { test as base, expect } from "@playwright/test";
export { expect };
export const test = base.extend({
  page: async ({ page, baseURL }, use, info) => {
    if (baseURL !== "http://127.0.0.1:4312")
      throw Error("Use npm run e2e for the isolated UI tests.");
    const value = /first bill|naira budget|budget can be skipped/.test(
      info.title,
    )
      ? "new"
      : info.title.includes("empty workspace")
        ? "empty"
        : "demo";
    await page.context().addCookies([{ name: "fixture", value, url: baseURL }]);
    await use(page);
  },
});
