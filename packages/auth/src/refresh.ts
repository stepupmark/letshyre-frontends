import { HttpError, NetworkError } from "@workspace/api"

import {
  clearSession,
  getAccessToken,
  getCsrfToken,
  readSession,
  saveAccessToken,
  saveCsrfToken,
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
    try {
      response = await fetchImpl(endpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      // offline or timed out: the refresh cookie may still be good, so keep the session
      throw new NetworkError("Token refresh failed", { cause: error })
    }
    if (isTransient(response.status)) throw new HttpError(response.status)
    if (!response.ok) return expire()

    const json = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null
    const data = (json?.data ?? json) as Record<string, unknown> | null
    const access = data?.access_token ?? data?.access
    if (typeof access !== "string" || !access) return expire()
    saveAccessToken(access)
    saveCsrfToken(data?.csrf_token)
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
