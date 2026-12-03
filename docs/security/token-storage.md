# Token storage

Where the session lives and why. ADR 0025 records the decision; the backend contract and open
questions are in [cookie-auth-plan.md](cookie-auth-plan.md).

## Today

| Token or record | Where                                                          | Readable by our code |
| --------------- | -------------------------------------------------------------- | -------------------- |
| Refresh token   | `refresh_token` HttpOnly cookie on the API host                | No                   |
| Access token    | a module variable in `packages/auth`, one per tab              | Yes, in memory only  |
| CSRF token      | `csrftoken` cookie if visible, else `localStorage` `csrfToken` | Yes                  |
| User record     | `localStorage` `user`, with every token field removed          | Yes                  |

- [client.ts](../../packages/auth/src/client.ts) sends `credentials: "include"` and
  `Authorization: Bearer <access>`, and runs a 401 through the refresher once.
- [refresh.ts](../../packages/auth/src/refresh.ts) posts to `user/v1/login_refresh_cookie/` with
  `X-CSRFToken`, behind a Web Lock because the backend rotates the refresh cookie. It saves the new
  access token in memory. Only a refused refresh ends the session; network errors and 5xx keep it.
- After a reload or in a new tab there is no access token yet: the first call gets a 401 and
  refreshes.
- `logout()` posts to `user/v1/logout_cookie/` with `X-CSRFToken`, then clears everything either
  way.
- `onAccountSwitch()` reloads a tab when another tab signs in as someone else, since the refresh
  cookie is shared.
- The legacy `accessToken` and `refreshToken` keys are only read to sign those sessions out once.

## What's left of the risk

A script injected into the page can read the access token from memory or call refresh itself, and
act as the user while the page is open. It can't take the refresh token. Keep the access token
short-lived, and keep the hash-based CSP (ADR 0012), `safeUrl` for API links and no
`dangerouslySetInnerHTML`.
