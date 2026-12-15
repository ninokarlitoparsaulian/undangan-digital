import { defineConfig, devices } from "@playwright/test";

// Local run: embedded Postgres on :5432 with the wedding schema and seed applied.
// The Chrome binary is taken from the host when PLAYWRIGHT_CHROME is set.
export default defineConfig({
  testDir: "tests/wedding",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3100",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chrome",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: process.env.PLAYWRIGHT_CHROME ? { executablePath: process.env.PLAYWRIGHT_CHROME } : {},
      },
    },
  ],
});
