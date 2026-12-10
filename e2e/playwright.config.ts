import { defineConfig, devices } from "@playwright/test";

// E2E_START=1 boots gnodev and the web app itself (CI); otherwise run `make chain` and `make web` first.
export default defineConfig({
  testDir: "./tests",
  timeout: 5 * 60_000,
  expect: { timeout: 120_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3000",
    ...devices["Pixel 7"],
  },
  webServer: process.env.E2E_START
    ? { command: "bash ../scripts/e2e-serve.sh", url: "http://localhost:3000/", timeout: 240_000, reuseExistingServer: false, stdout: "pipe" }
    : undefined,
});
