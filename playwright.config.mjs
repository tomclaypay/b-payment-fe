import { defineConfig } from "@playwright/test";

// BASE_URL picks the build under test: the Nuxt baseline on 3001 or Next on 3002.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  snapshotPathTemplate: "e2e/__screenshots__/{arg}{ext}",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3002",
    channel: "chrome",
  },
  webServer: {
    command: "node e2e/mock-api.mjs",
    url: "http://localhost:4010",
    reuseExistingServer: true,
  },
});
