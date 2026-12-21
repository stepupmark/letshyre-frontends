import { defineConfig, devices } from "@playwright/test"

const PORT = Number(process.env.E2E_PORT ?? 4173)

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: process.env.CI ? 4 : "50%",
  forbidOnly: Boolean(process.env.CI),
  // nightly retries once, so a real failure costs two runs instead of three
  retries: process.env.CI ? (process.env.NIGHTLY === "true" ? 1 : 2) : 0,
  reporter: process.env.CI ? [["blob"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      grepInvert: /@chromium-only/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      grepInvert: /@chromium-only/,
    },
  ],
  webServer: [
    {
      command: `node e2e/serve.ts ${PORT}`,
      port: PORT,
      reuseExistingServer: !process.env.CI,
    },
    ...(process.env.I18N_PREVIEW === "1"
      ? [{ command: "node ../app/e2e/serve.ts 5175", port: 5175 }]
      : []),
  ],
})
