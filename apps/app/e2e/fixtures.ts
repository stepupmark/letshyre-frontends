import AxeBuilder from "@axe-core/playwright"
import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { test as base, expect, type Page, type Route } from "@playwright/test"
import { loadEnv } from "vite"

const API = new URL(
  loadEnv("production", fileURLToPath(new URL("..", import.meta.url)), "VITE_")
    .VITE_API_BASE_URL ?? "https://api.letshyre.ai"
).origin

export const USERS = {
  employer: {
    role: "Employer",
    is_profile_completed: true,
    email: "employer@test.in",
  },
  employerNew: {
    role: "Employer",
    is_profile_completed: false,
    email: "new@test.in",
  },
  candidate: { role: "Candidate", email: "candidate@test.in" },
} as const

// fixtures name the production API; a build pointed elsewhere only lets media load from its own
export const fixture = (file: string) =>
  JSON.parse(
    readFileSync(new URL(`api/${file}`, import.meta.url), "utf8").replaceAll(
      "https://api.letshyre.ai",
      API
    )
  ) as Record<string, unknown>

const RECORDING = readFileSync(new URL("media/recording.webm", import.meta.url))

/** Answers the way S3 does: a part of the file when the browser asks for one. */
export async function serveRecording(route: Route) {
  const size = RECORDING.length
  const [, from = "", to = ""] =
    /bytes=(\d*)-(\d*)/.exec(
      (await route.request().headerValue("range")) ?? ""
    ) ?? []
  if (!from && !to)
    return route.fulfill({
      body: RECORDING,
      contentType: "video/webm",
      headers: { "accept-ranges": "bytes" },
    })
  const start = Number(from || 0)
  const end = Math.min(to ? Number(to) : size - 1, size - 1)
  return route.fulfill({
    status: 206,
    body: RECORDING.subarray(start, end + 1),
    contentType: "video/webm",
    headers: {
      "accept-ranges": "bytes",
      "content-range": `bytes ${start}-${end}/${size}`,
    },
  })
}

/** GET answers from e2e/api, keyed "GET /path/". Tests override per endpoint. */
const DEFAULTS: Handlers = {
  ...Object.fromEntries(
    readdirSync(new URL("api", import.meta.url))
      .filter((file) => file.endsWith(".json"))
      .map((file) => [
        `GET /${file.slice(0, -5).replaceAll(".", "/")}/`,
        fixture(file),
      ])
  ),
  // the API reads a candidate's own profile with a POST
  "POST /user/v1/candidate_profile/": fixture("user.v1.candidate_profile.json"),
  "GET /recordings/31.mp4": serveRecording,
}

type Handler = ((route: Route) => Promise<void>) | Record<string, unknown>
type Handlers = Record<string, Handler>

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

/** Answers a mocked call from a handler, with the CORS headers the browser needs. */
export const reply = async (route: Route, json: unknown, status = 200) =>
  route.fulfill({ status, json, headers: await cors(route) })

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
  /** `tips: true` leaves the one-time tips unseen */
  signInAs: (
    who: keyof typeof USERS,
    options?: { tips?: boolean }
  ) => Promise<void>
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
    async ({ page, browserName }, use) => {
      // Playwright's WebKit build crashes on the list-to-detail view transition
      if (browserName === "webkit")
        await page.addInitScript(() => {
          Reflect.deleteProperty(Document.prototype, "startViewTransition")
        })
      const unhandled: string[] = []
      await mockApi(page, {}, unhandled)
      await use((overrides) => mockApi(page, overrides, unhandled))
      expect(unhandled, "API calls without a mock").toEqual([])
    },
    { auto: true },
  ],
  signInAs: async ({ page }, use) => {
    await use(async (who, { tips = false } = {}) => {
      await page.addInitScript(
        ({ user, tips }) => {
          // once per tab, so a sign-out in the test sticks across reloads
          if (sessionStorage.getItem("e2e-seeded")) return
          sessionStorage.setItem("e2e-seeded", "1")
          localStorage.setItem("user", JSON.stringify(user))
          if (!tips) localStorage.setItem("tips:v1:seen", "search,credits")
        },
        { user: USERS[who], tips }
      )
    })
  },
})

export { expect }

// fails the test on any console error, uncaught error or CSP violation
export function watch(page: Page) {
  const problems: string[] = []
  page.on("pageerror", (e) => problems.push(e.message))
  page.on("console", (m) => {
    // Playwright's init scripts try every frame, including sandboxed previews
    if (m.text().startsWith("Blocked script execution in 'about:blank'")) return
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
  // a control left under the cursor would be judged in its hover colour
  await page.mouse.move(0, 0)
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
