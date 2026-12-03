import { createHttpClient, HttpError } from "@workspace/api"
import { delay, http, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import { createAuthedClient } from "../src/client.ts"
import { authRedirect, guestRedirect, safeNext } from "../src/guards.ts"
import {
  AccountInactiveError,
  login,
  logout,
  RoleNotAllowedError,
} from "../src/service.ts"
import {
  clearSession,
  onAccountSwitch,
  readSession,
  subscribe,
  updateUser,
} from "../src/session.ts"

const BASE = "https://api.test/"
const url = (path: string) => new URL(path, BASE).href
const server = setupServer()

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" })
})
afterEach(() => {
  server.resetHandlers()
  vi.unstubAllGlobals()
})
afterAll(() => {
  server.close()
})
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

function signIn(user: Record<string, unknown> = { role: "Employer" }) {
  localStorage.setItem("accessToken", "old-access")
  localStorage.setItem("refreshToken", "old-refresh")
  localStorage.setItem("user", JSON.stringify(user))
}

describe("token refresh", () => {
  it("refreshes once for concurrent 401s and saves the rotated tokens", async () => {
    signIn()
    let refreshes = 0
    server.use(
      http.get(url("jobs/"), ({ request }) =>
        request.headers.get("authorization") === "Bearer new-access"
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({}, { status: 401 })
      ),
      http.post(url("user/v1/login_refresh/"), async ({ request }) => {
        refreshes++
        expect(await request.json()).toEqual({ refresh_token: "old-refresh" })
        await delay(20)
        return HttpResponse.json({
          success: true,
          data: { access_token: "new-access", refresh_token: "new-refresh" },
        })
      })
    )
    const client = createAuthedClient({
      baseUrl: BASE,
      onSessionExpired: vi.fn(),
    })

    await Promise.all([
      client.get("/jobs/"),
      client.get("/jobs/"),
      client.get("/jobs/"),
    ])

    expect(refreshes).toBe(1)
    expect(localStorage.getItem("accessToken")).toBe("new-access")
    expect(localStorage.getItem("refreshToken")).toBe("new-refresh")
  })

  it("ends the session once when the refresh token is dead", async () => {
    signIn()
    server.use(
      http.get(url("jobs/"), () => HttpResponse.json({}, { status: 401 })),
      http.post(url("user/v1/login_refresh/"), () =>
        HttpResponse.json({}, { status: 401 })
      )
    )
    const onSessionExpired = vi.fn()
    const client = createAuthedClient({ baseUrl: BASE, onSessionExpired })

    const results = await Promise.allSettled([
      client.get("/jobs/"),
      client.get("/jobs/"),
    ])

    expect(results.every((r) => r.status === "rejected")).toBe(true)
    expect(onSessionExpired).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
    expect(localStorage.getItem("refreshToken")).toBeNull()
  })

  it.each([
    ["offline", () => HttpResponse.error()],
    ["down", () => HttpResponse.json({}, { status: 503 })],
  ])(
    "keeps the session when the refresh endpoint is %s, and refreshes on the next try",
    async (_, failure) => {
      signIn()
      let attempts = 0
      server.use(
        http.get(url("jobs/"), ({ request }) =>
          request.headers.get("authorization") === "Bearer new-access"
            ? HttpResponse.json({ ok: true })
            : HttpResponse.json({}, { status: 401 })
        ),
        http.post(url("user/v1/login_refresh/"), () => {
          attempts++
          return attempts === 1
            ? failure()
            : HttpResponse.json({ data: { access_token: "new-access" } })
        })
      )
      const onSessionExpired = vi.fn()
      const client = createAuthedClient({
        baseUrl: BASE,
        retries: 0,
        onSessionExpired,
      })

      await expect(client.get("/jobs/")).rejects.toThrow()
      expect(onSessionExpired).not.toHaveBeenCalled()
      expect(readSession().status).toBe("signed-in")
      expect(localStorage.getItem("refreshToken")).toBe("old-refresh")

      await expect(client.get("/jobs/")).resolves.toEqual({ ok: true })
    }
  )

  it("doesn't end the session when a sign-in is refused", async () => {
    signIn()
    server.use(
      http.post(url("user/v1/login/"), () =>
        HttpResponse.json({ message: "Invalid credentials" }, { status: 401 })
      )
    )
    const onSessionExpired = vi.fn()
    const client = createAuthedClient({ baseUrl: BASE, onSessionExpired })

    await expect(
      login(client, { email: "a@b.in", password: "wrong" })
    ).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).not.toHaveBeenCalled()
    expect(localStorage.getItem("refreshToken")).toBe("old-refresh")
  })

  it("retries a late 401 with the token an earlier refresh saved", async () => {
    signIn()
    let refreshes = 0
    let releaseSlow: (() => void) | undefined
    const slowHeld = new Promise<void>((resolve) => {
      releaseSlow = resolve
    })
    server.use(
      http.get(url("fast/"), ({ request }) =>
        request.headers.get("authorization") === "Bearer new-access"
          ? HttpResponse.json({ ok: "fast" })
          : HttpResponse.json({}, { status: 401 })
      ),
      http.get(url("slow/"), async ({ request }) => {
        if (request.headers.get("authorization") === "Bearer new-access")
          return HttpResponse.json({ ok: "slow" })
        await slowHeld
        return HttpResponse.json({}, { status: 401 })
      }),
      http.post(url("user/v1/login_refresh/"), () => {
        refreshes++
        return HttpResponse.json({
          success: true,
          data: { access_token: "new-access", refresh_token: "new-refresh" },
        })
      })
    )
    const client = createAuthedClient({
      baseUrl: BASE,
      onSessionExpired: vi.fn(),
    })

    const slow = client.get("/slow/")
    await expect(client.get("/fast/")).resolves.toEqual({ ok: "fast" })
    releaseSlow?.()

    await expect(slow).resolves.toEqual({ ok: "slow" })
    expect(refreshes).toBe(1)
    expect(localStorage.getItem("refreshToken")).toBe("new-refresh")
  })

  it("reuses a token another tab rotated instead of spending the refresh token", async () => {
    signIn()
    let refreshes = 0
    server.use(
      http.get(url("jobs/"), ({ request }) =>
        request.headers.get("authorization") === "Bearer other-tab"
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({}, { status: 401 })
      ),
      http.post(url("user/v1/login_refresh/"), () => {
        refreshes++
        return HttpResponse.json({}, { status: 401 })
      })
    )
    vi.stubGlobal("navigator", {
      locks: {
        request: (_name: string, run: () => Promise<unknown>) => {
          localStorage.setItem("accessToken", "other-tab")
          return run()
        },
      },
    })
    const client = createAuthedClient({
      baseUrl: BASE,
      onSessionExpired: vi.fn(),
    })

    await expect(client.get("/jobs/")).resolves.toEqual({ ok: true })
    expect(refreshes).toBe(0)
  })

  it("lets a guest's 401 through without refreshing or expiring", async () => {
    server.use(
      http.get(url("public/"), () => HttpResponse.json({}, { status: 401 }))
    )
    const onSessionExpired = vi.fn()

    await expect(
      createAuthedClient({ baseUrl: BASE, onSessionExpired }).get("/public/")
    ).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it("ends a session whose tokens are gone instead of failing every call", async () => {
    localStorage.setItem("user", JSON.stringify({ role: "Employer" }))
    server.use(
      http.get(url("jobs/"), () => HttpResponse.json({}, { status: 401 }))
    )
    const onSessionExpired = vi.fn()

    await expect(
      createAuthedClient({ baseUrl: BASE, onSessionExpired }).get("/jobs/")
    ).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
  })
})

describe("cookie sessions", () => {
  const cookieClient = (onSessionExpired = vi.fn()) =>
    createAuthedClient({
      baseUrl: BASE,
      mode: "cookie",
      retries: 0,
      onSessionExpired,
    })
  const signInWithCookie = () => {
    localStorage.setItem("user", JSON.stringify({ id: "1", role: "Employer" }))
    localStorage.setItem("csrfToken", "old-csrf")
  }

  it("renews once for concurrent 401s, keeps the new CSRF token and retries", async () => {
    signInWithCookie()
    let renewed = false
    let refreshes = 0
    server.use(
      http.get(url("jobs/"), () =>
        renewed
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({}, { status: 401 })
      ),
      http.post(url("user/v1/login_refresh_cookie/"), async ({ request }) => {
        refreshes++
        expect(request.headers.get("x-csrftoken")).toBe("old-csrf")
        await delay(20)
        renewed = true
        return HttpResponse.json({ data: { csrf_token: "new-csrf" } })
      })
    )
    const client = cookieClient()

    await Promise.all([client.get("/jobs/"), client.get("/jobs/")])

    expect(refreshes).toBe(1)
    expect(localStorage.getItem("csrfToken")).toBe("new-csrf")
    expect(Object.keys(localStorage)).not.toContain("accessToken")
  })

  it("retries without renewing when another tab renewed after the request went out", async () => {
    signInWithCookie()
    let refreshes = 0
    let calls = 0
    server.use(
      http.get(url("jobs/"), () => {
        calls++
        if (calls > 1) return HttpResponse.json({ ok: true })
        localStorage.setItem("refreshedAt", String(Date.now() + 1))
        return HttpResponse.json({}, { status: 401 })
      }),
      http.post(url("user/v1/login_refresh_cookie/"), () => {
        refreshes++
        return HttpResponse.json({})
      })
    )

    await expect(cookieClient().get("/jobs/")).resolves.toEqual({ ok: true })
    expect(refreshes).toBe(0)
  })

  it("ends the session when renewing is refused, but keeps it when the server is down", async () => {
    signInWithCookie()
    let status = 503
    server.use(
      http.get(url("jobs/"), () => HttpResponse.json({}, { status: 401 })),
      http.post(url("user/v1/login_refresh_cookie/"), () =>
        HttpResponse.json({}, { status })
      )
    )
    const onSessionExpired = vi.fn()
    const client = cookieClient(onSessionExpired)

    await expect(client.get("/jobs/")).rejects.toThrow()
    expect(readSession().status).toBe("signed-in")

    status = 401
    await expect(client.get("/jobs/")).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
    expect(localStorage.getItem("csrfToken")).toBeNull()
  })

  it("signs out a session that still holds the old tokens", () => {
    signIn()
    cookieClient()
    expect(readSession().status).toBe("guest")
    expect(localStorage.getItem("refreshToken")).toBeNull()
  })

  it("stores the user and CSRF token, never the token in the body", async () => {
    server.use(
      http.post(url("user/v1/login_cookie/"), () =>
        HttpResponse.json({
          success: true,
          data: {
            id: "1",
            role: "Candidate",
            access_token: "acc",
            csrf_token: "csrf",
          },
        })
      )
    )

    await login(cookieClient(), { email: "a@b.in", password: "x" })

    expect(readSession().status).toBe("signed-in")
    expect(localStorage.getItem("csrfToken")).toBe("csrf")
    expect(JSON.stringify(localStorage)).not.toContain("acc")
  })

  it("closes the server session when the role doesn't belong here", async () => {
    const closed = vi.fn()
    server.use(
      http.post(url("user/v1/login_cookie/"), () =>
        HttpResponse.json({ data: { id: "1", role: "Employer" } })
      ),
      http.post(url("user/v1/logout_cookie/"), () => {
        closed()
        return new HttpResponse(null, { status: 204 })
      })
    )

    await expect(
      login(
        cookieClient(),
        { email: "a@b.in", password: "x" },
        { roles: ["Candidate"] }
      )
    ).rejects.toBeInstanceOf(RoleNotAllowedError)
    expect(closed).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
  })

  it("tells a tab when another tab signs in as someone else", () => {
    signInWithCookie()
    const switched = vi.fn()
    const stop = onAccountSwitch(switched)
    const write = (user: Record<string, unknown> | null) => {
      if (user) localStorage.setItem("user", JSON.stringify(user))
      else localStorage.removeItem("user")
      window.dispatchEvent(new StorageEvent("storage", { key: "user" }))
    }

    write({ id: "1", role: "Employer", name: "renamed" })
    write(null)
    expect(switched).not.toHaveBeenCalled()

    write({ id: "2", role: "Candidate" })
    expect(switched).toHaveBeenCalledOnce()
    stop()
  })
})

describe("login and logout", () => {
  const client = createHttpClient({ baseUrl: BASE })

  it("stores the tokens apart from the user record", async () => {
    server.use(
      http.post(url("user/v1/login/"), ({ request }) => {
        expect(request.headers.get("authorization")).toBeNull()
        return HttpResponse.json({
          success: true,
          data: {
            role: "Candidate",
            email: "a@b.in",
            access_token: "acc",
            refresh_token: "ref",
          },
        })
      })
    )

    const user = await login(client, { email: "a@b.in", password: "x" })

    expect(user.role).toBe("Candidate")
    expect(localStorage.getItem("refreshToken")).toBe("ref")
    expect(localStorage.getItem("user")).not.toContain("ref")
  })

  it("refuses an inactive account without storing anything", async () => {
    server.use(
      http.post(url("user/v1/login/"), () =>
        HttpResponse.json({ role: "Employer", access: "acc", is_active: false })
      )
    )

    await expect(
      login(client, { email: "a@b.in", password: "x" })
    ).rejects.toBeInstanceOf(AccountInactiveError)
    expect(localStorage.getItem("accessToken")).toBeNull()
  })

  it("refuses a role this page doesn't serve and revokes its session", async () => {
    const revoked = vi.fn()
    server.use(
      http.post(url("user/v1/login/"), () =>
        HttpResponse.json({
          role: "Employer",
          access_token: "acc",
          refresh_token: "ref",
        })
      ),
      http.post(url("user/v1/logout/"), async ({ request }) => {
        revoked(await request.json(), request.headers.get("Authorization"))
        return HttpResponse.json({})
      })
    )
    const credentials = { email: "a@b.in", password: "x" }
    const listener = vi.fn()
    const stop = subscribe(listener)

    const refused = login(client, credentials, { roles: ["Candidate"] })

    await expect(refused).rejects.toBeInstanceOf(RoleNotAllowedError)
    await expect(refused).rejects.toMatchObject({ role: "Employer" })
    expect(revoked).toHaveBeenCalledWith({ refresh_token: "ref" }, "Bearer acc")
    expect(listener).not.toHaveBeenCalled()
    expect(localStorage.getItem("accessToken")).toBeNull()
    stop()
    await expect(login(client, credentials)).resolves.toMatchObject({
      role: "Employer",
    })
  })

  it("clears the session even when the server can't revoke it", async () => {
    signIn()
    localStorage.setItem("onboardingDraft", "keep")
    sessionStorage.setItem("chat:v1:42", "[]")
    sessionStorage.setItem("chat:v1:public", "[]")
    server.use(http.post(url("user/v1/logout/"), () => HttpResponse.error()))

    await logout(client)

    expect(readSession().status).toBe("guest")
    expect(localStorage.getItem("refreshToken")).toBeNull()
    expect(localStorage.getItem("onboardingDraft")).toBe("keep")
    expect(sessionStorage.getItem("chat:v1:42")).toBeNull()
    expect(sessionStorage.getItem("chat:v1:public")).toBe("[]")
  })
})

describe("guards", () => {
  const at = (path: string) => new URL(`https://letshyre.ai${path}`)

  it("sends signed-out visitors to their role's sign-in and back to the page they asked for", () => {
    expect(
      authRedirect(at("/employer/billing?checkout=pro"), {
        roles: ["Employer"],
      })
    ).toBe("/employer/sign-in?next=%2Femployer%2Fbilling%3Fcheckout%3Dpro")
    expect(authRedirect(at("/shared"))).toBe("/sign-in?next=%2Fshared")
  })

  it("keeps each role in its own area", () => {
    signIn({ role: "Candidate" })
    expect(
      authRedirect(at("/employer/dashboard"), { roles: ["Employer"] })
    ).toBe("/employee/jobs")
  })

  it("holds employers on onboarding until their profile is complete", () => {
    signIn({ role: "Employer", is_profile_completed: false })
    expect(authRedirect(at("/employer/jobs"))).toBe("/employer/onboarding")
    expect(authRedirect(at("/employer/onboarding"))).toBeNull()

    signIn({ role: "Employer", is_profile_completed: true })
    expect(authRedirect(at("/employer/onboarding"))).toBe("/employer/dashboard")
    expect(guestRedirect()).toBe("/employer/dashboard")
  })

  it("only follows same-site next paths", () => {
    expect(safeNext("/employer/billing?checkout=pro")).toBe(
      "/employer/billing?checkout=pro"
    )
    expect(safeNext("/employer/jobs?page=2#applicants")).toBe(
      "/employer/jobs?page=2#applicants"
    )
    for (const bad of [
      "//evil.com",
      "/\\evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "/\r\n/evil.com",
      "\\/evil.com",
      "https://evil.com",
      "javascript:alert(1)",
      "",
      null,
    ]) {
      expect(safeNext(bad)).toBeNull()
    }
  })
})

describe("session store", () => {
  it("treats a malformed or role-less record as signed out", () => {
    localStorage.setItem("user", "{not json")
    expect(readSession().status).toBe("guest")
    localStorage.setItem("user", JSON.stringify({ email: "a@b.in" }))
    expect(readSession().status).toBe("guest")
  })

  it("never exposes tokens kept in a legacy user record", () => {
    localStorage.setItem(
      "user",
      JSON.stringify({ role: "Employer", refresh: "r", access_token: "a" })
    )
    const session = readSession()
    expect(session.status === "signed-in" && session.user).toEqual({
      role: "Employer",
    })
  })

  it("merges profile changes without storing tokens", () => {
    signIn({ role: "Employer", is_profile_completed: false })
    updateUser({ is_profile_completed: true, refresh_token: "r" })
    expect(JSON.parse(localStorage.getItem("user") ?? "")).toEqual({
      role: "Employer",
      is_profile_completed: true,
    })
  })

  it("clears the session and signed-in chats, but keeps the public chat and drafts", () => {
    signIn()
    sessionStorage.setItem("chat:v1:employer", "[]")
    sessionStorage.setItem("chat:v1:public", "[]")
    localStorage.setItem("draft:post-job", "{}")

    clearSession()

    expect(readSession().status).toBe("guest")
    expect(localStorage.getItem("accessToken")).toBeNull()
    expect(sessionStorage.getItem("chat:v1:employer")).toBeNull()
    expect(sessionStorage.getItem("chat:v1:public")).toBe("[]")
    expect(localStorage.getItem("draft:post-job")).toBe("{}")
  })

  it("hears a sign-out from another tab", () => {
    signIn()
    const listener = vi.fn()
    const stop = subscribe(listener)

    localStorage.clear()
    window.dispatchEvent(new StorageEvent("storage", { key: null }))
    window.dispatchEvent(new StorageEvent("storage", { key: "unrelated" }))

    expect(listener).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
    stop()
  })
})
