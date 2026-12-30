import { defineConfig } from "@playwright/test";

// Smoke tests against a production build: run "npm run build" first, then "npm run test:e2e"
export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3100",
    // optional: use a browser that is already installed
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
