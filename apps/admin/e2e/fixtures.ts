import AxeBuilder from "@axe-core/playwright"
import { fileURLToPath } from "node:url"
import { test as base, expect, type Page, type Route } from "@playwright/test"
import { loadEnv } from "vite"

export const API = new URL(
  loadEnv("production", fileURLToPath(new URL("..", import.meta.url)), "VITE_")
    .VITE_API_BASE_URL ?? "https://api.letshyre.ai"
).origin

// shape of POST user/v1/login_cookie/ for an admin
export const ADMIN = {
  id: "8d1f6c2e-0000-4000-8000-000000000001",
  name: null,
  username: "admin",
  email: "admin@letshyre.ai",
  phone_number: null,
  role: "Admin",
  is_active: true,
  is_superuser: true,
  is_profile_completed: false,
}

export const CREDIT = {
  success: true,
  data: { id: "1", credit_value: "50.00", is_active: true },
}

const SYSTEM_CONFIG = {
  success: true,
  data: {
    id: 1,
    maintenance_mode: false,
    max_file_upload_size_mb: 25,
    api_rate_limit_per_min: 600,
    default_video_retention_days: 180,
    updated_at: "2026-11-18T09:00:00Z",
  },
}

export const signedIn = (user: Record<string, unknown>) => ({
  success: true,
  message: "Login successful",
  data: { ...user, access_token: "e2e-access" },
})

// credentialed calls need the exact origin echoed back, not *
async function cors(route: Route) {
  const request = route.request()
  return {
    "access-control-allow-origin": (await request.headerValue("origin")) ?? "",
    "access-control-allow-credentials": "true",
    "access-control-allow-headers":
      (await request.headerValue("access-control-request-headers")) ?? "",
    "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  }
}

export const reply = async (route: Route, json: unknown, status = 200) =>
  route.fulfill({ status, json, headers: await cors(route) })

type Handler = ((route: Route) => Promise<void>) | Record<string, unknown>
export type Handlers = Record<string, Handler>

const NOTHING = {
  success: true,
  data: { count: 0, total_pages: 1, current_page: 1, results: [] },
}

const DEFAULTS: Handlers = {
  "GET /user/v1/admin/profile/": {
    success: true,
    data: { id: ADMIN.id, name: "Asha Rao", email: ADMIN.email },
  },
  // the maintenance notice loads on every page
  "GET /commonapp/v1/admin/settings/system-config/": SYSTEM_CONFIG,
  // the sidebar's pending count loads on every page
  "GET /user/v1/admin_kyc_management/": NOTHING,
}

/** The browser never reaches the real API; unknown calls fail the test. */
async function mockApi(page: Page, overrides: Handlers, unhandled: string[]) {
  const handlers: Handlers = { ...DEFAULTS, ...overrides }
  await page.route(`${API}/**`, async (route) => {
    const request = route.request()
    if (request.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers: await cors(route) })
    const key = `${request.method()} ${new URL(request.url()).pathname}`
    const handler = handlers[key]
    if (typeof handler === "function") return handler(route)
    if (handler === undefined) {
      unhandled.push(key)
      return route.fulfill({
        status: 501,
        headers: await cors(route),
        json: {},
      })
    }
    return reply(route, handler)
  })
}

export const test = base.extend<{
  /** set false where the last state is checked on purpose elsewhere */
  axeAtEnd: boolean
  checkAxe: undefined
  api: (overrides: Handlers) => Promise<void>
  signIn: () => Promise<void>
}>({
  axeAtEnd: [true, { option: true }],
  // every passing test also leaves the page it ends on clean under axe
  checkAxe: [
    async ({ page, axeAtEnd }, use, info) => {
      await use(undefined)
      if (!axeAtEnd || info.status !== info.expectedStatus) return
      if (!page.url().startsWith("http") || page.isClosed()) return
      await axe(page)
    },
    { auto: true },
  ],
  api: [
    async ({ page }, use) => {
      const unhandled: string[] = []
      await mockApi(page, {}, unhandled)
      await use((overrides) => mockApi(page, overrides, unhandled))
      expect(unhandled, "API calls without a mock").toEqual([])
    },
    { auto: true },
  ],
  signIn: async ({ page }, use) => {
    await use(async () => {
      await page.addInitScript((user) => {
        // once per tab, so a sign-out in the test sticks across reloads
        if (sessionStorage.getItem("e2e-seeded")) return
        sessionStorage.setItem("e2e-seeded", "1")
        localStorage.setItem("user", JSON.stringify(user))
      }, ADMIN)
    })
  },
})

export { expect }

// collects console errors, uncaught errors and CSP violations
export function watch(page: Page) {
  const problems: string[] = []
  page.on("pageerror", (e) => problems.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(m.text())
  })
  void page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      console.error(`CSP: ${e.violatedDirective} ${e.blockedURI}`)
    })
  })
  return problems
}

export const axe = async (page: Page) => {
  // a test can end while the page is still loading its data
  await page.waitForLoadState("networkidle")
  // a step mid-fade reads as low contrast
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) =>
          a.playState !== "running" ||
          a.effect?.getTiming().iterations === Infinity
      )
  )
  // a transition that starts after that check still settles within this window
  await expect
    .poll(async () => (await new AxeBuilder({ page }).analyze()).violations, {
      timeout: 15_000,
    })
    .toEqual([])
}
