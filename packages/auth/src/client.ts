import {
  createHttpClient,
  type HttpClient,
  type HttpClientOptions,
} from "@workspace/api"

import { createCookieRefresher, createRefresher } from "./refresh.ts"
import {
  clearSession,
  getAccessToken,
  getCsrfToken,
  getRefreshToken,
  hasLegacyTokens,
  readSession,
} from "./session.ts"

export type AuthMode = "bearer" | "cookie"
export type AuthedClient = HttpClient & { mode: AuthMode }

export interface AuthedClientOptions extends Omit<
  HttpClientOptions,
  "getAuthHeader" | "refreshAuth" | "onUnauthorized"
> {
  /** The session ended: send the user to sign in. Not called for guests. */
  onSessionExpired: () => void
  mode?: AuthMode
}

export function createAuthedClient({
  onSessionExpired,
  mode = "bearer",
  ...options
}: AuthedClientOptions): AuthedClient {
  return {
    mode,
    ...(mode === "cookie"
      ? cookieClient(options, onSessionExpired)
      : bearerClient(options, onSessionExpired)),
  }
}

function cookieClient(
  options: Omit<AuthedClientOptions, "onSessionExpired" | "mode">,
  onSessionExpired: () => void
) {
  // signed in before cookies: those tokens go, and the person signs in again
  if (hasLegacyTokens()) clearSession()
  const refresh = createCookieRefresher({
    baseUrl: options.baseUrl,
    fetch: options.fetch,
    onExpired: onSessionExpired,
  })
  return createHttpClient({
    ...options,
    credentials: "include",
    getCsrfToken,
    refreshAuth: (_, sentAt) => refresh(sentAt),
    onUnauthorized: () => {
      // still 401 after a good refresh; a failed refresh has already cleaned up
      if (readSession().status !== "signed-in") return
      clearSession()
      onSessionExpired()
    },
  })
}

function bearerClient(
  options: Omit<AuthedClientOptions, "onSessionExpired" | "mode">,
  onSessionExpired: () => void
) {
  const refresh = createRefresher({
    baseUrl: options.baseUrl,
    fetch: options.fetch,
    onExpired: onSessionExpired,
  })
  return createHttpClient({
    ...options,
    getAuthHeader: () => {
      const token = getAccessToken()
      return token ? `Bearer ${token}` : null
    },
    refreshAuth: (sentAuth) =>
      refresh(sentAuth?.replace(/^Bearer /, "") ?? null),
    onUnauthorized: () => {
      if (!getRefreshToken()) return
      clearSession()
      onSessionExpired()
    },
  })
}
