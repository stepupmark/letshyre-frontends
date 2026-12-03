import { HttpError, ResponseShapeError, type HttpClient } from "@workspace/api"

import {
  clearSession,
  getRefreshToken,
  isRole,
  markRefreshed,
  readSession,
  saveCsrfToken,
  saveTokens,
  saveUser,
  ROLES,
  type Role,
  type User,
} from "./session.ts"

export class AccountInactiveError extends Error {
  override name = "AccountInactiveError"
}

/** A valid account whose role doesn't belong in this app. */
export class RoleNotAllowedError extends Error {
  override name = "RoleNotAllowedError"
  readonly role: Role
  constructor(role: Role) {
    super(`${role} can't sign in here`)
    this.role = role
  }
}

const record = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {}

type Client = HttpClient & { mode?: "bearer" | "cookie" }

const usesCookies = (client: Client) => client.mode === "cookie"

const closeCookieSession = (client: Client) =>
  client
    .post("user/v1/logout_cookie/", undefined, { auth: false })
    .catch(() => undefined)

/** Signs in and stores the session. The returned role decides where to go. */
export async function login(
  client: Client,
  credentials: { email: string; password: string },
  { roles = [ROLES.employer, ROLES.candidate] }: { roles?: Role[] } = {}
): Promise<User> {
  const cookies = usesCookies(client)
  const json = record(
    await client.post(
      cookies ? "user/v1/login_cookie/" : "user/v1/login/",
      credentials,
      { auth: false }
    )
  )
  if (json.success === false) throw new HttpError(200, json)
  const data = record(json.data ?? json)

  const access = data.access_token ?? data.access ?? data.token
  if (!cookies && typeof access !== "string")
    throw new ResponseShapeError("Login returned no token")
  if (data.is_active === false) {
    if (cookies) await closeCookieSession(client)
    throw new AccountInactiveError("Account inactive")
  }

  // checked before anything is stored, so other tabs never see a stray session
  if (!isRole(data.role))
    throw new ResponseShapeError("Login returned an unknown role")
  const refresh = data.refresh_token ?? data.refresh
  if (!roles.includes(data.role)) {
    // the server already opened a session, so close it before refusing
    if (cookies) await closeCookieSession(client)
    else if (typeof refresh === "string" && typeof access === "string")
      await client
        .post(
          "user/v1/logout/",
          { refresh_token: refresh },
          { auth: false, headers: { Authorization: `Bearer ${access}` } }
        )
        .catch(() => undefined)
    throw new RoleNotAllowedError(data.role)
  }

  if (cookies) {
    saveCsrfToken(data.csrf_token)
    markRefreshed()
  } else if (typeof access === "string")
    saveTokens(access, typeof refresh === "string" ? refresh : undefined)
  saveUser(data)

  const session = readSession()
  if (session.status !== "signed-in") {
    clearSession()
    throw new ResponseShapeError("Login didn't save a session")
  }
  return session.user
}

/** Revokes the refresh token on the server, then clears the session regardless. */
let signingOut = false

/** True once this tab chose to sign out, so the expired-session prompt stays shut. */
export const isSigningOut = () => signingOut

export async function logout(client: Client) {
  signingOut = true
  const refresh = getRefreshToken()
  try {
    if (usesCookies(client)) await closeCookieSession(client)
    else if (refresh)
      await client.post("user/v1/logout/", { refresh_token: refresh })
  } catch {
    /* the local session goes either way */
  } finally {
    clearSession()
  }
}
