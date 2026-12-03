import { HttpError, ResponseShapeError, type HttpClient } from "@workspace/api"

import {
  clearSession,
  getCsrfToken,
  isRole,
  readSession,
  saveAccessToken,
  saveCsrfToken,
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

// the server finds the session by its refresh cookie, so no access token is needed
function closeServerSession(client: HttpClient) {
  const csrf = getCsrfToken()
  return client.post("user/v1/logout_cookie/", undefined, {
    auth: false,
    headers: csrf ? { "X-CSRFToken": csrf } : {},
  })
}

/** Signs in and stores the session. The returned role decides where to go. */
export async function login(
  client: HttpClient,
  credentials: { email: string; password: string },
  { roles = [ROLES.employer, ROLES.candidate] }: { roles?: Role[] } = {}
): Promise<User> {
  const json = record(
    await client.post("user/v1/login_cookie/", credentials, { auth: false })
  )
  if (json.success === false) throw new HttpError(200, json)
  const data = record(json.data ?? json)

  // checked before anything is stored, so other tabs never see a stray session
  const refusal =
    data.is_active === false
      ? new AccountInactiveError("Account inactive")
      : !isRole(data.role)
        ? new ResponseShapeError("Login returned an unknown role")
        : roles.includes(data.role)
          ? null
          : new RoleNotAllowedError(data.role)
  if (refusal) {
    // the server already set its cookies, so close that session before refusing
    await closeServerSession(client).catch(() => undefined)
    throw refusal
  }

  if (typeof data.access_token !== "string" || !data.access_token) {
    await closeServerSession(client).catch(() => undefined)
    throw new ResponseShapeError("Login returned no access token")
  }
  saveAccessToken(data.access_token)
  saveCsrfToken(data.csrf_token)
  saveUser(data)

  const session = readSession()
  if (session.status !== "signed-in") {
    clearSession()
    throw new ResponseShapeError("Login didn't save a session")
  }
  return session.user
}

let signingOut = false

/** True once this tab chose to sign out, so the expired-session prompt stays shut. */
export const isSigningOut = () => signingOut

/** Ends the session on the server, then clears it here regardless. */
export async function logout(client: HttpClient) {
  signingOut = true
  try {
    await closeServerSession(client)
  } catch {
    /* the local session goes either way */
  } finally {
    clearSession()
  }
}
