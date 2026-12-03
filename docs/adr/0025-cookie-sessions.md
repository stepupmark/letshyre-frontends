# 0025 · Sessions live in HttpOnly cookies

Accepted 2026-12-03. Supersedes [0005](./0005-session-storage.md).

## Context

Access and refresh tokens sat in `localStorage`, readable by any script on the origin. An in-memory
access token wouldn't have fixed it: an injected script could call refresh and read the new token
from the body. The backend now offers cookie versions of login, refresh and logout.

## Decision

- The API keeps Simple JWT, but both tokens travel only in `Secure; HttpOnly; SameSite=Strict`
  cookies on the API host. No token appears in a response body.
- App and admin get separate cookies, chosen by the request's `Origin`, so both can be signed in
  in one browser.
- `@workspace/auth` sends `credentials: "include"` and `X-CSRFToken` on unsafe requests. The CSRF
  token comes back in the login and refresh bodies.
- The user record, without tokens, stays in `localStorage` under `user`, so guards stay synchronous
  and tabs still hear each other sign in and out. A tab reloads when another signs in as someone
  else, because the cookie is shared.
- A 401 renews through `login_refresh_cookie/` behind a Web Lock. A `refreshedAt` time in
  `localStorage` lets a request sent before another tab's refresh just retry.
- A session left with the old token keys is signed out once.
- Local development proxies `/api` through the Vite dev server so the cookies land on `localhost`.

## Consequences

- A script injected into the page can still act as the user while the page is open, but can't take
  a credential away with it.
- The backend must answer credentialed CORS for the exact app and admin origins, check `Origin` and
  the CSRF token, and return 401 (not 403) for a missing session.
- Everyone signed in before the switch signs in once more.
- The details and open backend questions are in
  [cookie-auth-plan.md](../security/cookie-auth-plan.md).
