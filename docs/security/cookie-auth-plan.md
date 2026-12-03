# Cookie authentication: backend follow-up and frontend plan

What the backend delivered, what we still need from them, and how the frontend moves to cookies.
Background and the full rule list are in [cookie-auth-requirements.md](cookie-auth-requirements.md);
where the two differ, this file wins.

## Decisions

| Topic            | Decision                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Design           | Simple JWT stays, in `HttpOnly` cookies, on the terms in "Only if Simple JWT must stay" of the requirements doc               |
| Tokens in bodies | None. The cookie is the only credential; the frontend never sees a token                                                      |
| Who is signed in | The user record (no tokens) stays in `localStorage` under `user`. Guards and cross-tab sync don't change. No session endpoint |
| Admin and app    | Separate cookies, picked by `Origin`. An app cookie is refused on admin endpoints, and the reverse                            |
| Existing users   | The new build deletes the old tokens once and people sign in again. The backend then revokes all old refresh tokens           |
| Local dev        | The Vite dev server proxies `/api/*` to a non-production API, so cookies land on `localhost`                                  |
| Scripts          | Contract tests and `capture-fixtures.ts` sign in with cookies too, so Bearer can be turned off completely                     |
| Rollout          | Admin first, then the app                                                                                                     |

## What the backend delivered

`POST /user/v1/login_cookie/` (same body as `login/`), `/user/v1/login_refresh_cookie/` and
`/user/v1/logout_cookie/`.

Problems found on 2026-12-03:

1. **The login response still returns `access_token` in the body.** It is a 5-hour JWT
   (`exp − iat = 18000`). Anything that can run script in the page can read it, so the cookie adds
   almost nothing while it's there.
2. **The endpoints aren't on `api.letshyre.ai`.** `login_cookie/` answers 404 there.
3. **CORS on `api.letshyre.ai` doesn't allow the app or admin origins.** A preflight from
   `https://app.letshyre.ai` or `https://adm.letshyre.ai` gets no `Access-Control-Allow-Origin`.
   `http://localhost:5173` does get one, which must go before credentials are switched on.

## Questions for the backend engineer

### Blocking

1. Remove `access_token` (and any refresh token) from the bodies of `login_cookie/` and
   `login_refresh_cookie/`. Keep the user fields; add `csrf_token` (question 9).
2. Which host serves the new endpoints today, and which non-production API can we proxy to in local
   development? It must accept `Origin: http://localhost:5174` (app) and `http://localhost:5175`
   (admin).
3. Use separate cookies for the app and admin, chosen by the request's `Origin`, and refuse an app
   cookie on admin endpoints and the reverse. Both apps call the same API host, so one cookie name
   means an admin sign-in replaces the app session in that browser.
4. CORS in production: allow exactly `https://app.letshyre.ai` and `https://adm.letshyre.ai` with
   `Access-Control-Allow-Credentials: true`, echo the origin, `Vary: Origin`, on error responses too.
   Remove `http://localhost:5173`. The marketing origin gets no credentialed access.

### The cookies

5. Send us the exact `Set-Cookie` line for each cookie (access and refresh, app and admin). We
   expect `Secure; HttpOnly; SameSite=Strict`, no `Domain`, and:
   - access cookie: `__Host-` prefix, `Path=/`, lifetime 5 to 15 minutes (today it's 5 hours);
   - refresh cookie: sent only to the refresh and logout endpoints (for example
     `__Secure-` prefix with `Path=/user/v1/`), so it doesn't travel with every request.
6. Lifetimes: candidates and employers 7 days idle and 30 days absolute; admin 1 hour idle,
   24 hours absolute, and cookies that end with the browser. How is the absolute limit kept across
   rotations (for example an original-login claim copied into each new refresh token)?
7. Refresh: is it `POST` with no body? Does every call rotate the refresh token, blacklist the old
   one, and treat reuse of an old one as theft (revoke the whole family)? How many seconds of grace
   for two tabs refreshing at once? What does it answer when the refresh cookie is missing, expired
   or revoked? We need 401 `not_authenticated`.
8. Logout: does it work when the access cookie has already expired (identifying the session by the
   refresh cookie)? It must blacklist the refresh token, expire every cookie with the same name,
   path and prefix it was set with, and answer 204 even when there was nothing to revoke.

### CSRF and errors

9. How is CSRF enforced on the cookie endpoints? We need: an `Origin` allowlist on every unsafe
   request (including login and logout), plus a token we send as `X-CSRFToken`. The app can't read a
   cookie set by the API host, so the token must come back as `csrf_token` in the login and refresh
   bodies. A missing or wrong token gets 403 `csrf_failed`.
10. A missing or expired access cookie must answer 401, not 403. DRF answers 403 unless the
    authentication class sets `authenticate_header`. Please confirm with a request that has no
    cookie.
11. Login with the wrong role, or an inactive account: does it refuse (403 `role_not_allowed`,
    403 `account_inactive`) without setting any cookie? Today the frontend signs out again after
    such a login.

### Everything else that signs a person in or out

12. Do registration, OTP verification, Google or other sign-in, or password reset ever return
    tokens or sign the person in? Each of those needs a cookie version too.
13. Do password reset and password change revoke all of the user's refresh tokens? Do deactivation
    and a role change?
14. Is anything other than our web apps using the Bearer endpoints (mobile app, partner, the old
    site)? Once the web apps are on cookies we want Bearer turned off for them and `login/`,
    `login_refresh/` and `logout/` removed.

## Frontend plan

Built on `feat/cookie-auth`, one commit per step. Admin can ship from the `feat(admin)` commit before
the app moves; the last commit removes the bearer flow and needs both apps on cookies.

Each step is its own commit and keeps `pnpm check` green. Steps 1 to 4 can be built against mocks
before the backend answers; step 6 needs questions 1 to 9 answered.

### 1. HTTP client: credentials and CSRF (`packages/api`)

- `createHttpClient` gets `credentials?: RequestCredentials` (default `"same-origin"`) and
  `getCsrfToken?: () => string | null`.
- `raw()` passes `credentials` to `fetch`, and adds `X-CSRFToken` on `POST`, `PUT`, `PATCH` and
  `DELETE` when a token exists. `prepare()` returns `credentials` too, so `xhrUpload` sets
  `xhr.withCredentials` and the header.
- A 403 whose `code` is `csrf_failed` goes through the same refresh-and-retry-once path as a 401
  (a fresh refresh returns a fresh token).
- Tests (MSW): credentials and header are sent on unsafe calls only; uploads carry both; a
  `csrf_failed` retries once and then gives up.

### 2. Session: drop tokens, keep the user (`packages/auth/src/session.ts`)

- Remove `getAccessToken`, `getRefreshToken` and `saveTokens` in cookie mode. The `user` record and
  `subscribe` stay.
- Add a CSRF token store: in memory plus `localStorage` (`csrfToken`), so a new tab can make its first
  unsafe call. It isn't a credential on its own; the cookie is.
- `clearSession()` also deletes `csrfToken`, and once deletes the legacy `accessToken` and
  `refreshToken` keys (the cutover sign-out).
- Cross-tab account switch: when another tab writes a `user` with a different `id`, this tab
  reloads, so it doesn't render one person's cached data under another's name.

### 3. Refresh (`packages/auth/src/refresh.ts`)

- Posts to `login_refresh_cookie/` with no body and `credentials: "include"`; saves `csrf_token` and
  any user fields from the response.
- Keep the in-tab single flight and the `letshyre:token-refresh` Web Lock. Without readable tokens,
  "another tab already refreshed" is decided by a `refreshedAt` timestamp in `localStorage`: if a
  refresh finished after the failed request was sent, retry without refreshing.
- Keep the split: a network error or 408/429/5xx keeps the session; a 401 ends it.
- `withAuthRetry` passes the time the request was sent instead of the `Authorization` header it
  carried.

### 4. Login and logout (`packages/auth/src/service.ts`, `client.ts`)

- `login()` posts to `login_cookie/`, no longer requires a token in the body, saves `csrf_token` and
  the user. The role and inactive checks stay; on a wrong role it still calls `logout_cookie/` as a
  backstop until question 11 is confirmed.
- `logout()` posts to `logout_cookie/` (no body), then clears the session either way.
- `createAuthedClient` takes `mode: "bearer" | "cookie"` for the rollout. Cookie mode sends no
  `Authorization`, sets `credentials: "include"` and wires `getCsrfToken`. `onUnauthorized` checks
  the session record instead of the refresh token.
- Tests: the existing `packages/auth/test/auth.test.ts` cases, rewritten for cookie mode (refresh
  single flight, transient failure keeps the session, 401 ends it, wrong role signs out, logout
  clears even when the call fails), plus the cross-tab `refreshedAt` case.

### 5. Local development

- Each app's `vite.config.ts` proxies `/api` to `DEV_API_TARGET` (read with `loadEnv`, not a
  `VITE_` variable, so it never reaches the bundle), strips the `/api` prefix, and keeps the
  browser's `Origin`. `.env.example` sets `VITE_API_BASE_URL=http://localhost:5174/api/` (admin
  `5175`).
- Chrome and Firefox keep `Secure` cookies on `http://localhost`; Safari doesn't, so develop sign-in
  in Chrome or Firefox. Note this in each app's README.

### 6. Admin on cookies

- `apps/admin/app/lib/api.ts` creates the client with `mode: "cookie"`.
- e2e: `access.spec.ts` and `session.spec.ts` mock the `_cookie` endpoints. Mocks don't need real
  cookies; they check the frontend never reads or stores a token and that 401 → refresh → retry
  still works, and that a failed refresh signs out.
- Release admin. Watch for a few days: sign-in, refresh after 15 minutes idle, sign-out, uploads,
  and both apps signed in side by side in one browser.

### 7. App on cookies

- Same change in `apps/app/app/lib/api.ts`, then `auth.spec.ts`, `smoke.spec.ts` and
  `candidate-onboarding.spec.ts` mocks move to the `_cookie` endpoints.
- `contracts.live.test.ts`: sign in through `login_cookie/`, read `Set-Cookie`, and send it back
  as a `Cookie` header with `Origin` and `X-CSRFToken`. `capture-fixtures.ts` takes
  `STAGING_EMAIL` and `STAGING_PASSWORD` and does the same, instead of `STAGING_TOKEN`.
- Release the app.

### 8. Clean up

- Remove bearer mode, `mode`, `getAuthHeader` and the old endpoint names from `packages/auth` and
  `packages/api`.
- Tell the backend to turn off Bearer for the web apps, revoke all outstanding refresh tokens and
  remove the old endpoints (question 14).
- Record the change as an ADR that supersedes ADR 0005. Rewrite
  [token-storage.md](token-storage.md), and change the "Tokens stay in localStorage" rule in the root
  `CLAUDE.md`.

## Done when

- [ ] No token in any response body, in `localStorage` or in `sessionStorage`.
- [ ] The cookies have the attributes agreed in question 5.
- [ ] An unsafe request without `X-CSRFToken`, or from the marketing or an unknown origin, is
      refused.
- [ ] Admin and app signed in side by side in one browser keep separate sessions.
- [ ] An idle tab refreshes and retries without the user noticing; two tabs refreshing at once
      don't sign each other out.
- [ ] A cookie copied before logout or password reset gets 401 afterwards.
- [ ] Signing in as someone else in one tab reloads the other tabs.
- [ ] Uploads work with progress.
- [ ] Sign-in survives a reload in Chrome, Firefox and Safari.
- [ ] Contract tests pass nightly against the live API using cookies.
