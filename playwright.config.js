// @ts-check
import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000";
const PREINSTALLED_CHROME =
  "/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell";
const launchOptions = fs.existsSync(PREINSTALLED_CHROME)
  ? { executablePath: PREINSTALLED_CHROME }
  : undefined;

export default defineConfig({
  testDir: "./e2e",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. */
  reporter: [["list"], ["html", { open: "never" }]],
  /* Shared settings for all the projects below. */
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    ...(launchOptions ? { launchOptions } : {}),
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: true,
  },
});
