# Cookie authentication: backend follow-up and frontend plan

What the backend delivered, what we still need from them, and how the frontend uses it. Background
is in [cookie-auth-requirements.md](cookie-auth-requirements.md); where the two differ, this file
wins.

## What the backend delivered

From the backend engineer's notes and the dev API, 2026-12-03:

| Endpoint                             | Behaviour                                                                                                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST user/v1/login_cookie/`         | Body `{email, password, role}`. 200 with the user and `data.access_token`; sets `refresh_token` and `refresh_csrf`. Wrong password: `{"success": false, "message": "Invalid credentials."}` |
| `POST user/v1/login_refresh_cookie/` | No body. `X-Refresh-CSRF` must equal the `refresh_csrf` cookie. 200 with `data.access_token`; rotates both cookies                                                                          |
| `POST user/v1/logout_cookie/`        | No body or CSRF header. Blacklists the refresh token, deletes both cookies, always 205. 500 only on an internal error, cookies still cleared                                                |
| Every other endpoint                 | `Authorization: Bearer <access>` only; access tokens sent as cookies are ignored                                                                                                            |

| Cookie          | Attributes                                                         |
| --------------- | ------------------------------------------------------------------ |
| `refresh_token` | `HttpOnly; Secure; SameSite=Lax; Path=/`                           |
| `refresh_csrf`  | `Secure; Domain=.letshyre.ai` in production, readable by the pages |

| Refresh case                  | Response                                                               |
| ----------------------------- | ---------------------------------------------------------------------- |
| No cookie                     | 400 "Refresh token is required."                                       |
| Blacklisted or expired cookie | 401 "Invalid or expired refresh token."                                |
| Missing or wrong CSRF header  | "CSRF validation failed for refresh token cookie." (status to confirm) |

## Decisions

| Topic            | Decision                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Access token     | From the login and refresh bodies, kept in memory per tab, sent as `Authorization: Bearer`            |
| Refresh token    | Only in the HttpOnly `refresh_token` cookie; our code never sees it                                   |
| CSRF             | Read from the `refresh_csrf` cookie on every refresh and sent as `X-Refresh-CSRF`; never stored       |
| Who is signed in | The user record (no tokens) stays in `localStorage` under `user`. Guards and cross-tab sync unchanged |
| Reload, new tab  | No startup call: the first request gets a 401 and refreshes                                           |
| Failed refresh   | Any 4xx ends the session; network errors, 408, 429 and 5xx keep it                                    |
| Existing users   | The old `accessToken` and `refreshToken` keys are deleted once and people sign in again               |
| Local dev        | The Vite dev server proxies `/api/*` and strips `Domain`, so both cookies land on `localhost`         |
| Rollout          | Admin first, then the app                                                                             |

## Questions for the backend engineer

### Blocking

1. **Access token lifetime.** It is 5 hours (`exp − iat = 18000`). Anything that can run script in
   the page can read it from memory, so please bring it down to 5 to 15 minutes.
2. **Hosts.** `login_cookie/` answers 404 on `api.letshyre.ai`. Which host serves it, and which
   non-production API can we proxy to locally?
3. **CORS in production.** Allow exactly `https://app.letshyre.ai` and `https://adm.letshyre.ai`
   with `Access-Control-Allow-Credentials: true`, the origin echoed, `Vary: Origin`, and
   `Authorization, Content-Type, X-Refresh-CSRF` allowed, on error responses too. Remove
   `http://localhost:5173`.

### The cookies

4. Can `refresh_token` be `SameSite=Strict` with a path limited to the refresh and logout
   endpoints? It is sent on every API call today.
5. `refresh_csrf` on `.letshyre.ai` can be read, and overwritten, by any `letshyre.ai` subdomain,
   including the public site. A page there can set its own value and send the same header, so the
   header-equals-cookie check passes. Please tie the CSRF value to the refresh token (store it with
   the token, or sign it with the token's ID) and refuse a value that wasn't issued with that token.
   Please also check `Origin` against the app and admin origins on refresh and logout.
6. App and admin share one cookie name on one API host, so signing in to admin replaces the app
   session in that browser. Can the cookie be chosen by `Origin` (or admin get its own host)?
7. Is reuse of an old refresh token treated as theft (revoke the family)? How many seconds of grace
   for two tabs refreshing at once?
8. Refresh with no cookie answers 400; please make it 401. Which status does a CSRF failure use?

### Everything else that signs a person in or out

9. Sign-in sends the page's `role` (`Candidate` or `Employer` in the app, `Admin` in admin), and a
   wrong one answers "Invalid credentials." Does that, and an inactive account, refuse without
   setting cookies?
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
  `X-Refresh-CSRF`, a Web Lock across tabs, legacy keys signed out once, `onAccountSwitch`.
- Both apps: `/api` dev proxy (`DEV_API_TARGET`), account-switch reload, e2e mocks on the `_cookie`
  endpoints.
- `contracts.live.test.ts` and `capture-fixtures.ts` sign in through `login_cookie/` and use the
  access token from the body.

## Done when

- [ ] No refresh token in any response body; no token in `localStorage` or `sessionStorage`.
- [ ] The refresh cookie has the attributes agreed in question 4.
- [ ] A refresh without the CSRF header, with a CSRF value not issued for that refresh token, or
      from an unknown origin, is refused.
- [ ] An idle tab refreshes and retries without the user noticing; two tabs refreshing at once
      don't sign each other out.
- [ ] A refresh cookie copied before logout or password reset gets 401 afterwards.
- [ ] Signing in as someone else in one tab reloads the other tabs.
- [ ] Sign-in survives a reload in Chrome, Firefox and Safari.
