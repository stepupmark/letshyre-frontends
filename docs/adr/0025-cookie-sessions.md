# 0025 · Refresh token in an HttpOnly cookie, access token in memory

Accepted 2026-12-03. Supersedes [0005](./0005-session-storage.md).

## Context

Access and refresh tokens sat in `localStorage`, readable by any script on the origin. The backend
now offers `login_cookie/`, `login_refresh_cookie/` and `logout_cookie/`: the refresh token travels
in an HttpOnly cookie named `refresh_token`, and the access token comes back in the response body.
API calls still authenticate with `Authorization: Bearer`; the API ignores cookies on them.

## Decision

- The access token lives in a module variable in `@workspace/auth`, never in storage. Each tab
  holds its own and loses it on reload.
- Every client call sends `credentials: "include"` and `Authorization: Bearer <access>` when the tab
  has a token.
- A 401, including the first call after a reload or in a new tab, posts to
  `login_refresh_cookie/` with `X-Refresh-CSRF`, takes the new access token from the body and retries
  once. A Web Lock makes tabs take turns, because the backend rotates the refresh cookie.
- The CSRF token is the `refresh_csrf` cookie, which the API sets on `.letshyre.ai` without
  `HttpOnly` and rotates on every refresh. The apps read it and send it back as `X-Refresh-CSRF`.
- The user record, without tokens, stays in `localStorage` under `user`, so guards stay synchronous
  and tabs hear each other sign in and out. A tab reloads when another signs in as someone else,
  because the refresh cookie is shared.
- A session left with the old token keys is signed out once.
- Local development proxies `/api` through the Vite dev server so the refresh cookie lands on
  `localhost`.

## Consequences

- An injected script can no longer take the refresh token. It can still read the access token from
  memory or call refresh, so the access token must be short-lived (it is 5 hours today).
- A reload costs one extra request: the first call gets a 401 and refreshes.
- The backend must answer credentialed CORS for the exact app and admin origins, including
  `Authorization` and `X-Refresh-CSRF` in the allowed headers.
- Everyone signed in before the switch signs in once more.
- Open backend questions are in [cookie-auth-plan.md](../security/cookie-auth-plan.md).
