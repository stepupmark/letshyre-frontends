import { createHttpClient, type HttpClientOptions } from "@workspace/api"

import { createRefresher } from "./refresh.ts"
import {
  clearSession,
  getAccessToken,
  hasLegacyTokens,
  readSession,
} from "./session.ts"

export interface AuthedClientOptions extends Omit<
  HttpClientOptions,
  "credentials" | "getAuthHeader" | "refreshAuth" | "onUnauthorized"
> {
  /** The session ended: send the user to sign in. Not called for guests. */
  onSessionExpired: () => void
}

export function createAuthedClient({
  onSessionExpired,
  ...options
}: AuthedClientOptions) {
  // tokens left in storage by the old flow: drop them and sign in again
  if (hasLegacyTokens()) clearSession()
  const refresh = createRefresher({
    baseUrl: options.baseUrl,
    fetch: options.fetch,
    onExpired: onSessionExpired,
  })
  return createHttpClient({
    ...options,
    credentials: "include",
    getAuthHeader: () => {
      const token = getAccessToken()
      return token ? `Bearer ${token}` : null
    },
    refreshAuth: (sentAuth) =>
      refresh(sentAuth?.replace(/^Bearer /, "") ?? null),
    onUnauthorized: () => {
      // still 401 after a good refresh; a failed refresh has already cleaned up
      if (readSession().status !== "signed-in") return
      clearSession()
      onSessionExpired()
    },
  })
}
