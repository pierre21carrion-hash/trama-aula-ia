import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
const channel =
  process.env.PLAYWRIGHT_CHANNEL ||
  (existsSync("/Applications/Microsoft Edge.app") ? "msedge" : undefined);
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  fullyParallel: true,
  timeout: 180000,
  use: {
    baseURL: "http://127.0.0.1:3107",
    channel,
    headless: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:3107",
    reuseExistingServer: true,
    timeout: 60000,
  },
});
