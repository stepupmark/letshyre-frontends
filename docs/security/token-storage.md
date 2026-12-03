# Token storage

Where the session lives and why. ADR 0025 records the decision; the backend contract and open
questions are in [cookie-auth-plan.md](cookie-auth-plan.md).

## Today

The API sets its access and refresh tokens as `Secure; HttpOnly; SameSite=Strict` cookies on its own
host. No script in our apps can read them, and no response body carries them.

| `localStorage` key | Holds                                         | Written by                |
| ------------------ | --------------------------------------------- | ------------------------- |
| `user`             | the login payload, with any token fields gone | `login()`, `updateUser()` |
| `csrfToken`        | the CSRF token from the login or refresh body | `login()`, the refresher  |
| `refreshedAt`      | when a tab last renewed the session           | `login()`, the refresher  |

- [client.ts](../../packages/auth/src/client.ts) sends `credentials: "include"` and `X-CSRFToken`
  on unsafe requests, and runs a 401 (or a 403 `csrf_failed`) through the refresher once.
- [refresh.ts](../../packages/auth/src/refresh.ts) posts to `user/v1/login_refresh_cookie/` behind
  a Web Lock, because the backend rotates the refresh cookie. A request sent before another tab's
  refresh retries without refreshing again. Only a refused refresh ends the session; network errors
  and 5xx keep it.
- `logout()` posts to `user/v1/logout_cookie/`, then clears the keys either way.
- `onAccountSwitch()` reloads a tab when another tab signs in as someone else, since the cookie is
  shared.
- The legacy `accessToken` and `refreshToken` keys are only read to sign those sessions out once.

## What's left of the risk

A script injected into the page can still make requests as the user while the page is open, so the
hash-based CSP (ADR 0012), `safeUrl` for API links and no `dangerouslySetInnerHTML` still matter. It
can no longer copy a token and use it elsewhere.
