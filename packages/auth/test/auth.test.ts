import { HttpError } from "@workspace/api"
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
import { authRedirect, guestRedirect } from "../src/guards.ts"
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
  saveAccessToken,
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
  clearSession()
  localStorage.clear()
  sessionStorage.clear()
})

function signIn(user: Record<string, unknown> = { id: "1", role: "Employer" }) {
  localStorage.setItem("user", JSON.stringify(user))
  document.cookie = "refresh_csrf=old-csrf"
}

const authed = (onSessionExpired = vi.fn()) =>
  createAuthedClient({ baseUrl: BASE, retries: 0, onSessionExpired })

describe("session refresh", () => {
  it("gets an access token from the refresh cookie once for concurrent 401s and retries", async () => {
    signIn()
    const sent: (string | null)[] = []
    let refreshes = 0
    server.use(
      http.get(url("jobs/"), ({ request }) => {
        const auth = request.headers.get("authorization")
        sent.push(auth)
        return auth === "Bearer new"
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({}, { status: 401 })
      }),
      http.post(url("user/v1/login_refresh_cookie/"), async ({ request }) => {
        refreshes++
        expect(request.headers.get("x-refresh-csrf")).toBe("old-csrf")
        await delay(20)
        return HttpResponse.json({
          data: { access_token: "new" },
        })
      })
    )
    const client = authed()

    await Promise.all([client.get("/jobs/"), client.get("/jobs/")])

    expect(refreshes).toBe(1)
    expect(sent).toEqual([null, null, "Bearer new", "Bearer new"])
    expect(JSON.stringify(localStorage)).not.toContain('"new"')
  })

  it("ends the session when a request is still refused after a good refresh", async () => {
    signIn()
    server.use(
      http.get(url("jobs/"), () => HttpResponse.json({}, { status: 401 })),
      http.post(url("user/v1/login_refresh_cookie/"), () =>
        HttpResponse.json({ data: { access_token: "new" } })
      )
    )
    const onSessionExpired = vi.fn()

    await expect(authed(onSessionExpired).get("/jobs/")).rejects.toBeInstanceOf(
      HttpError
    )
    expect(onSessionExpired).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
  })

  it("ends the session when renewing is refused, but keeps it when the server is down", async () => {
    signIn()
    let status = 503
    server.use(
      http.get(url("jobs/"), () => HttpResponse.json({}, { status: 401 })),
      http.post(url("user/v1/login_refresh_cookie/"), () =>
        HttpResponse.json({}, { status })
      )
    )
    const onSessionExpired = vi.fn()
    const client = authed(onSessionExpired)

    await expect(client.get("/jobs/")).rejects.toThrow()
    expect(readSession().status).toBe("signed-in")

    status = 401
    await expect(client.get("/jobs/")).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
  })

  it("keeps the session when the refresh reply can't be read", async () => {
    signIn()
    server.use(
      http.get(url("jobs/"), () => HttpResponse.json({}, { status: 401 })),
      http.post(url("user/v1/login_refresh_cookie/"), () =>
        HttpResponse.html("<p>proxy</p>")
      )
    )
    const onSessionExpired = vi.fn()

    await expect(authed(onSessionExpired).get("/jobs/")).rejects.toThrow()
    expect(onSessionExpired).not.toHaveBeenCalled()
    expect(readSession().status).toBe("signed-in")
  })

  it("sends no token after a sign-out here mid-refresh or in another tab", async () => {
    signIn()
    const sent: (string | null)[] = []
    server.use(
      http.get(url("jobs/"), ({ request }) => {
        sent.push(request.headers.get("authorization"))
        return HttpResponse.json({}, { status: 401 })
      }),
      http.post(url("user/v1/login_refresh_cookie/"), () => {
        clearSession()
        return HttpResponse.json({ data: { access_token: "late" } })
      })
    )
    const client = authed()
    await expect(client.get("/jobs/")).rejects.toThrow()
    await expect(client.get("/jobs/")).rejects.toThrow()

    signIn()
    saveAccessToken("old")
    localStorage.removeItem("user")
    await expect(client.get("/jobs/")).rejects.toThrow()

    expect(sent).toEqual([null, null, null])
  })

  it("lets a guest's 401 through without refreshing or expiring", async () => {
    server.use(
      http.get(url("public/"), () => HttpResponse.json({}, { status: 401 }))
    )
    const onSessionExpired = vi.fn()

    await expect(
      authed(onSessionExpired).get("/public/")
    ).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it("signs out a session that still holds the old tokens", () => {
    signIn()
    localStorage.setItem("refreshToken", "legacy")
    authed()
    expect(readSession().status).toBe("guest")
    expect(localStorage.getItem("refreshToken")).toBeNull()
  })
})

describe("login and logout", () => {
  const credentials = { email: "a@b.in", password: "x" }

  it("keeps the access token in memory and sends it as a bearer token", async () => {
    server.use(
      http.post(url("user/v1/login_cookie/"), () =>
        HttpResponse.json({
          success: true,
          data: {
            id: "1",
            role: "Candidate",
            access_token: "acc",
          },
        })
      ),
      http.get(url("jobs/"), ({ request }) =>
        HttpResponse.json({ auth: request.headers.get("authorization") })
      )
    )
    const client = authed()

    await login(client, credentials)

    expect(readSession().status).toBe("signed-in")
    expect(await client.get("/jobs/")).toEqual({ auth: "Bearer acc" })
    expect(JSON.stringify(localStorage)).not.toContain("acc")
  })

  it.each([
    [
      "an inactive account",
      { role: "Candidate", is_active: false },
      AccountInactiveError,
    ],
    [
      "a role this page doesn't serve",
      { role: "Employer" },
      RoleNotAllowedError,
    ],
  ])(
    "refuses %s and closes the session the server opened",
    async (_, user, refusal) => {
      const closed = vi.fn()
      server.use(
        http.post(url("user/v1/login_cookie/"), () =>
          HttpResponse.json({ data: { id: "1", ...user } })
        ),
        http.post(url("user/v1/logout_cookie/"), () => {
          closed()
          return new HttpResponse(null, { status: 204 })
        })
      )
      const listener = vi.fn()
      const stop = subscribe(listener)

      await expect(
        login(authed(), credentials, { roles: ["Candidate"] })
      ).rejects.toBeInstanceOf(refusal)
      expect(closed).toHaveBeenCalledOnce()
      expect(listener).not.toHaveBeenCalled()
      expect(readSession().status).toBe("guest")
      stop()
    }
  )

  it("refuses a sign-in without an access token and closes the server session", async () => {
    const closed = vi.fn()
    server.use(
      http.post(url("user/v1/login_cookie/"), () =>
        HttpResponse.json({ data: { id: "1", role: "Candidate" } })
      ),
      http.post(url("user/v1/logout_cookie/"), () => {
        closed()
        return new HttpResponse(null, { status: 204 })
      })
    )

    await expect(login(authed(), credentials)).rejects.toThrow(
      "Login returned no access token"
    )
    expect(closed).toHaveBeenCalledOnce()
    expect(readSession().status).toBe("guest")
  })

  it("doesn't end the session when a sign-in is refused", async () => {
    signIn()
    server.use(
      http.post(url("user/v1/login_cookie/"), () =>
        HttpResponse.json({ message: "Invalid credentials" }, { status: 401 })
      )
    )
    const onSessionExpired = vi.fn()

    await expect(
      login(authed(onSessionExpired), credentials)
    ).rejects.toBeInstanceOf(HttpError)
    expect(onSessionExpired).not.toHaveBeenCalled()
    expect(readSession().status).toBe("signed-in")
  })

  it("clears the session even when the server can't end it", async () => {
    signIn()
    localStorage.setItem("onboardingDraft", "keep")
    sessionStorage.setItem("chat:v1:42", "[]")
    sessionStorage.setItem("chat:v1:public", "[]")
    server.use(
      http.post(url("user/v1/logout_cookie/"), () => HttpResponse.error())
    )

    await logout(authed())

    expect(readSession().status).toBe("guest")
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
    ).toBe("/candidate/jobs")
  })

  it("sends signed-in employers home from guest pages", () => {
    signIn({ role: "Employer" })
    expect(guestRedirect()).toBe("/employer/dashboard")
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
    signIn({ role: "Employer", email: "old@test.in" })
    updateUser({ email: "new@test.in", refresh_token: "r" })
    expect(JSON.parse(localStorage.getItem("user") ?? "")).toEqual({
      role: "Employer",
      email: "new@test.in",
    })
  })

  it("clears the session and signed-in chats, but keeps the public chat and drafts", () => {
    signIn()
    sessionStorage.setItem("chat:v1:employer", "[]")
    sessionStorage.setItem("chat:v1:public", "[]")
    localStorage.setItem("draft:post-job", "{}")

    clearSession()

    expect(readSession().status).toBe("guest")
    expect(sessionStorage.getItem("chat:v1:employer")).toBeNull()
    expect(sessionStorage.getItem("chat:v1:public")).toBe("[]")
    expect(localStorage.getItem("draft:post-job")).toBe("{}")
  })

  it("tells a tab when another tab signs in as someone else", () => {
    signIn()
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
