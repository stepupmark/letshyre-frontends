import { defineConfig, devices } from "@playwright/test"

const PORT = Number(process.env.E2E_PORT ?? 4180)

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // past half the cores the browsers slow each other down and flows time out
  workers: process.env.CI ? 4 : "50%",
  forbidOnly: Boolean(process.env.CI),
  // nightly retries once, so a real failure costs two runs instead of three
  retries: process.env.CI ? (process.env.NIGHTLY === "true" ? 1 : 2) : 0,
  reporter: process.env.CI ? [["blob"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // axe would otherwise sample text colours mid fade-in
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      // WebKit runs the longer journeys two to three times slower than Chromium
      timeout: 60_000,
    },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `node e2e/serve.ts ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
})
