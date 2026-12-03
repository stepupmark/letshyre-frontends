import { createHttpClient, type HttpClientOptions } from "@workspace/api"

import { createRefresher } from "./refresh.ts"
import {
  clearSession,
  getCsrfToken,
  hasLegacyTokens,
  readSession,
} from "./session.ts"

export interface AuthedClientOptions extends Omit<
  HttpClientOptions,
  "credentials" | "getCsrfToken" | "refreshAuth" | "onUnauthorized"
> {
  /** The session ended: send the user to sign in. Not called for guests. */
  onSessionExpired: () => void
}

/** Talks to the API with its session cookies; the browser holds the session, never our code. */
export function createAuthedClient({
  onSessionExpired,
  ...options
}: AuthedClientOptions) {
  // signed in before cookies: those tokens go, and the person signs in again
  if (hasLegacyTokens()) clearSession()
  const refresh = createRefresher({
    baseUrl: options.baseUrl,
    fetch: options.fetch,
    onExpired: onSessionExpired,
  })
  return createHttpClient({
    ...options,
    credentials: "include",
    getCsrfToken,
    refreshAuth: refresh,
    onUnauthorized: () => {
      // still 401 after a good refresh; a failed refresh has already cleaned up
      if (readSession().status !== "signed-in") return
      clearSession()
      onSessionExpired()
    },
  })
}
