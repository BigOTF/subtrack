import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "src/tests",
  testMatch: "**/*.spec.ts",
  expect: { timeout: 20000 },
  workers: 1,
  timeout: 90000,
  use: {actionTimeout:15000,
    baseURL: "http://localhost:3000",
    channel: "msedge",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
