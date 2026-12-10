import { defineConfig, devices } from "@playwright/test"

const PORT = Number(process.env.E2E_PORT ?? 4181)

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: process.env.CI ? 4 : "50%",
  forbidOnly: Boolean(process.env.CI),
  // nightly retries once, so a real failure costs two runs instead of three
  retries: process.env.CI ? (process.env.NIGHTLY === "true" ? 1 : 2) : 0,
  reporter: process.env.CI ? [["blob"], ["list"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
})
