import { defineConfig } from "@playwright/test";
const release = !!process.env.SUBTRACK_RELEASE;
const baseURL = release ? "http://127.0.0.1:4311" : "http://127.0.0.1:4312";
export default defineConfig({
  testDir: "src/tests",
  testMatch: release?["**/account.spec.ts","**/landing.spec.ts"]:"**/*.spec.ts",testIgnore:release?[]:["**/account.spec.ts","**/landing.spec.ts"],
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
    command: release ? "npm run start -- -H 127.0.0.1 -p 4311" : "node src/tests/fixture.mjs",
    url: baseURL,
    reuseExistingServer:false,
    timeout: 120000,
  },
});
