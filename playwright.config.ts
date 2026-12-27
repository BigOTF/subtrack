import { defineConfig } from "@playwright/test";
const release = !!process.env.SUBTRACK_RELEASE;
const baseURL = release ? "http://127.0.0.1:4311" : "http://localhost:3000";
export default defineConfig({
  testDir: "src/tests",
  testMatch: "**/*.spec.ts",
  expect: { timeout: 20000 },
  workers: 1,
  timeout: 90000,
  use: {
    actionTimeout: 15000,
    baseURL,
    channel: "msedge",
    reducedMotion: "reduce",
  },
  webServer: {
    command: release ? "npm run start -- -H 127.0.0.1 -p 4311" : "npm run dev",
    url: baseURL,
    reuseExistingServer: !release,
    timeout: 120000,
  },
});
