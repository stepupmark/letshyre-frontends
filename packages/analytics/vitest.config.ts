import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "jsdom",
    // a subdomain, so a cookie set for the parent domain differs from a host-only one
    environmentOptions: { jsdom: { url: "https://www.letshyre.ai/" } },
    include: ["test/**/*.test.{ts,tsx}"],
    coverage: {
      include: ["src/**"],
      reporter: ["text-summary"],
      thresholds: { lines: 90, functions: 90, branches: 85 },
    },
  },
})
