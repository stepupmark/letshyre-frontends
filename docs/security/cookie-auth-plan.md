# Cookie authentication: backend follow-up and frontend plan

What the backend delivered, what we still need from them, and how the frontend uses it. Background
is in [cookie-auth-requirements.md](cookie-auth-requirements.md); where the two differ, this file
wins.

## What the backend delivered

Checked against the dev API on 2026-12-03:

| Endpoint                             | Behaviour                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------ |
| `POST user/v1/login_cookie/`         | Same body as `login/`. Sets the refresh cookie; the body holds the user and `access_token` |
| `POST user/v1/login_refresh_cookie/` | Reads the `refresh_token` cookie and checks CSRF; returns a new access token in the body   |
| `POST user/v1/logout_cookie/`        | Ends the session found by the refresh cookie                                               |
| Every other endpoint                 | `Authorization: Bearer <access>` only; access tokens sent as cookies are ignored           |

## Decisions

| Topic            | Decision                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Access token     | From the login and refresh bodies, kept in memory per tab, sent as `Authorization: Bearer`            |
| Refresh token    | Only in the HttpOnly `refresh_token` cookie; our code never sees it                                   |
| Who is signed in | The user record (no tokens) stays in `localStorage` under `user`. Guards and cross-tab sync unchanged |
| Reload, new tab  | No startup call: the first request gets a 401 and refreshes                                           |
| Existing users   | The old `accessToken` and `refreshToken` keys are deleted once and people sign in again               |
| Local dev        | The Vite dev server proxies `/api/*` to a non-production API, so the cookie lands on `localhost`      |
| Rollout          | Admin first, then the app                                                                             |

## Questions for the backend engineer

### Blocking

1. **CSRF on refresh and logout.** How does the frontend get the token, and in which header does it
   go back? `X-CSRFToken` with a matching `csrftoken` cookie was refused. In production the app on
   `app.letshyre.ai` can't read a cookie set by `api.letshyre.ai`, so please also return it as
   `csrf_token` in the login and refresh bodies.
2. **Access token lifetime.** It is 5 hours (`exp − iat = 18000`). Anything that can run script in
   the page can read it from memory, so please bring it down to 5 to 15 minutes.
3. **Hosts.** `login_cookie/` answers 404 on `api.letshyre.ai`. Which host serves it, and which
   non-production API can we proxy to locally?
4. **CORS in production.** Allow exactly `https://app.letshyre.ai` and `https://adm.letshyre.ai`
   with `Access-Control-Allow-Credentials: true`, the origin echoed, `Vary: Origin`, and
   `Authorization, Content-Type, X-CSRFToken` allowed, on error responses too. Remove
   `http://localhost:5173`.

### The cookie

5. Send the exact `Set-Cookie` line for the refresh cookie. We expect `Secure; HttpOnly;
SameSite=Strict`, no `Domain`, and a path that limits it to the refresh and logout endpoints.
6. App and admin share one cookie name on one API host, so signing in to admin replaces the app
   session in that browser. Can the cookie be chosen by `Origin` (or admin get its own host)?
7. Refresh: does every call rotate the refresh token, blacklist the old one, and treat reuse of an
   old one as theft? How many seconds of grace for two tabs refreshing at once? A missing, expired
   or revoked refresh cookie must answer 401.
8. Logout: must blacklist the refresh token, expire the cookie with the same name and path, and
   answer 204 even when there was nothing to revoke.

### Everything else that signs a person in or out

9. Login with the wrong role or an inactive account: does it refuse without setting the cookie?
   Today the frontend calls `logout_cookie/` after such a login.
10. Do registration, OTP verification or password reset ever return tokens? Each needs a cookie
    version too.
11. Do password reset, password change, deactivation and role changes revoke the user's refresh
    tokens?
12. Once both apps are on the cookie endpoints, can `login/`, `login_refresh/` and `logout/` be
    removed for the web apps?

## Frontend

Done on `feat/cookie-auth`:

- `packages/api`: `credentials` option; uploads set `withCredentials`.
- `packages/auth`: access token in memory, Bearer on every call, refresh through the cookie with
  `X-CSRFToken`, a Web Lock across tabs, legacy keys signed out once, `onAccountSwitch`.
- Both apps: `/api` dev proxy (`DEV_API_TARGET`), account-switch reload, e2e mocks on the `_cookie`
  endpoints.
- `contracts.live.test.ts` and `capture-fixtures.ts` sign in through `login_cookie/` and use the
  access token from the body.

## Done when

- [ ] No refresh token in any response body; no token in `localStorage` or `sessionStorage`.
- [ ] The refresh cookie has the attributes agreed in question 5.
- [ ] A refresh or logout without the CSRF token, or from an unknown origin, is refused.
- [ ] An idle tab refreshes and retries without the user noticing; two tabs refreshing at once
      don't sign each other out.
- [ ] A refresh cookie copied before logout or password reset gets 401 afterwards.
- [ ] Signing in as someone else in one tab reloads the other tabs.
- [ ] Sign-in survives a reload in Chrome, Firefox and Safari.
