import { defineConfig, devices } from "@playwright/test";

process.env.PLAYWRIGHT_BROWSERS_PATH ??= "0";

const port = 4180;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "android-tablet", use: { ...devices["Galaxy Tab S9 landscape"] } },
    { name: "ipad", use: { ...devices["iPad (gen 11) landscape"] } },
  ],
  webServer: {
    command: "npm run build && npm run preview",
    port,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
