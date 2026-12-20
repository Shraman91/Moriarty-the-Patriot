import { defineConfig, devices } from "@playwright/test";

const existingServer = process.env.PLAYWRIGHT_BASE_URL;
const url = existingServer ?? "http://127.0.0.1:3017";

export default defineConfig({
  testDir: "./e2e",
  timeout: 150_000,
  expect: { timeout: 10_000 },
  use: { ...devices["Desktop Chrome"], channel: "chromium", baseURL: url, trace: "retain-on-failure" },
  webServer: existingServer ? undefined : {
    command: "npm run build && npm start -- --hostname 127.0.0.1 --port 3017",
    url,
    timeout: 180_000,
  },
});
