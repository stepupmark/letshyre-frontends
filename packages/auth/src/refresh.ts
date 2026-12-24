import { HttpError, NetworkError } from "@workspace/api"

import {
  clearSession,
  getAccessToken,
  getCsrfToken,
  readSession,
  saveAccessToken,
} from "./session.ts"

export interface RefresherOptions {
  baseUrl: string
  timeoutMs?: number
  /** Called once when a signed-in session could not be refreshed. */
  onExpired?: () => void
  fetch?: typeof fetch
}

const isTransient = (status: number) =>
  status === 408 || status === 429 || status >= 500

// the backend rotates the refresh cookie and rejects the old one, so tabs take turns
function withTabLock<T>(run: () => Promise<T>): Promise<T> {
  return typeof navigator !== "undefined" && "locks" in navigator
    ? navigator.locks.request("letshyre:token-refresh", run)
    : run()
}

/**
 * Gets a new access token with the refresh cookie; concurrent 401s share one call.
 * Resolves false when the session is over; rejects, keeping the session, when the network or
 * server failed.
 */
export function createRefresher({
  baseUrl,
  timeoutMs = 15_000,
  onExpired,
  fetch: fetchImpl = (...args) => globalThis.fetch(...args),
}: RefresherOptions): (failedAccess?: string | null) => Promise<boolean> {
  const root = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`
  const endpoint = new URL("user/v1/login_refresh_cookie/", root)
  let inflight: Promise<boolean> | null = null

  const expire = () => {
    clearSession()
    onExpired?.()
    return false
  }

  async function run(failedAccess: string | null) {
    const current = getAccessToken()
    if (current && current !== failedAccess) return true
    if (readSession().status !== "signed-in") return false

    const csrf = getCsrfToken()
    let response: Response
    let body: string
    try {
      response = await fetchImpl(endpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...(csrf ? { "X-Refresh-CSRF": csrf } : {}),
        },
        signal: AbortSignal.timeout(timeoutMs),
      })
      body = await response.text()
    } catch (error) {
      // offline or timed out: the refresh cookie may still be good, so keep the session
      throw new NetworkError("Token refresh failed", { cause: error })
    }
    // signed out while this was in flight
    if (readSession().status !== "signed-in") return false
    if (isTransient(response.status)) throw new HttpError(response.status)
    if (!response.ok) return expire()

    let json: Record<string, unknown> | null
    try {
      json = JSON.parse(body) as Record<string, unknown> | null
    } catch (error) {
      // a proxy's page or a cut-off reply says nothing about the session
      throw new NetworkError("Token refresh was unreadable", { cause: error })
    }
    const data = (json?.data ?? json) as Record<string, unknown> | null
    const access = data?.access_token ?? data?.access
    if (typeof access !== "string" || !access) return expire()
    saveAccessToken(access)
    return true
  }

  // a 401 can land after another request already refreshed, so compare with the token it sent
  return (failedAccess = getAccessToken()) => {
    inflight ??= withTabLock(() => run(failedAccess)).finally(() => {
      inflight = null
    })
    return inflight
  }
}
