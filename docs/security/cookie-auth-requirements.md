# Cookie authentication: backend requirements

The backend chose JWTs in cookies; the decisions, follow-up questions and frontend plan are in
[cookie-auth-plan.md](cookie-auth-plan.md), which wins where the two differ.

For the backend engineer. We want to replace the tokens the web apps keep in `localStorage` with a
session cookie that JavaScript can't read. MUST items block the release; SHOULD items need a reason
if skipped.

## Setup today

- Django with Simple JWT. `user/v1/login/` returns access and refresh tokens in the body,
  `user/v1/login_refresh/` rotates them, `user/v1/logout/` takes the refresh token.
- The web apps send `Authorization: Bearer <access>`.
- `https://app.letshyre.ai` (employers, candidates) and `https://adm.letshyre.ai` (admin) call
  `https://api.letshyre.ai`. The public site (`beta.letshyre.ai`, later `www.letshyre.ai`) calls public
  endpoints only.

## Questions to answer first

1. Which Django and DRF versions are we on, and is Redis available?
2. Does anything that isn't a web browser use these tokens (desktop app, mobile app, partner,
   script, the old site)?
3. Could admin get its own API host (for example `adm-api.letshyre.ai`)? Then each host has one
   cookie and the two-cookie middleware in section 2 isn't needed.
4. Does `user/v1/user_register/` sign the person in?
5. Is there a non-production API on a `letshyre.ai` host? (see Environments)

## 1. Design

- MUST use server-side sessions: the cookie holds only a random opaque ID, and user, role and
  expiry live on the server. Django's `db`, `cache_db` or `cache` (Redis) session engines do this;
  `signed_cookies` MUST NOT be used, because it can't be revoked.
- MUST NOT return any session ID or token in a response body to the web apps.
- MUST be able to revoke every session of one user. Django's session store can't look sessions up
  by user, so keep a user-to-sessions index (or use a package that does).

Why not JWTs in cookies: we have one first-party API, so sessions give instant revocation and no
refresh flow. If Simple JWT has to stay, see the last section.

## 2. The cookie

```
Set-Cookie: __Host-Http-lh_app=<opaque>; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=<seconds>
```

- MUST set `Secure` and `HttpOnly`.
- MUST NOT set `Domain`. The cookie stays on `api.letshyre.ai`, never `.letshyre.ai`.
- SHOULD use `SameSite=Strict`. The apps and the API are same-site, so their requests still carry
  it. Use `Lax` only if a real flow breaks, and tell us which.
- SHOULD use the `__Host-Http-` prefix. Browsers that don't know it still apply the `__Host-` rules.
- MUST use two cookies, `__Host-Http-lh_app` and `__Host-Http-lh_admin`. Both apps call the same API
  host, so one shared name would let an admin sign-in overwrite an app session.
- MUST pick the cookie from the request's `Origin`, store that audience on the session, and reject
  a session used from the other origin. Django has one `SESSION_COOKIE_NAME`, so this needs a small
  middleware.
- MUST issue a new session ID at sign-in and at any privilege change.

## 3. Lifetimes

Enforced on the server; the cookie's `Max-Age` is not the control.

| Who                 | Idle timeout | Absolute timeout | Cookie                  |
| ------------------- | ------------ | ---------------- | ----------------------- |
| Candidate, Employer | 7 days       | 30 days          | persistent              |
| Admin               | 1 hour       | 24 hours         | ends with the browser\* |

\*No `Max-Age`. The admin panel also signs out after 30 idle minutes, ending the server session too.

- Activity extends the idle timeout, never the absolute one.
- For candidates and employers, the server MUST re-send the cookie with a fresh `Max-Age` on
  activity, at most once a day. Safari can cap cookies from an API on a different IP range to 7
  days from when they were set; re-sending keeps active users signed in. (Django's
  `SESSION_SAVE_EVERY_REQUEST` works but writes on every request.)
- MUST revoke on the server for: logout, password reset (all sessions), password change (all other
  sessions, new ID for this one), account deactivated, role or permission change, team member
  removed.

## 4. CSRF

`SameSite` alone is not enough: every `*.letshyre.ai` host counts as the same site.

- MUST reject `POST`, `PUT`, `PATCH` and `DELETE` whose `Origin` is not on the allowlist for that
  endpoint, including login, logout, OTP, registration and password reset. In Django, list the app
  and admin origins in `CSRF_TRUSTED_ORIGINS`.
- MUST require a CSRF token on every authenticated unsafe request, sent as `X-CSRFToken`,
  including multipart uploads.
- The token MUST come back in the body of the login and session responses. The apps can't read a
  cookie set by `api.letshyre.ai`, and we don't want the CSRF cookie widened to `.letshyre.ai`.
  Django: `CSRF_USE_SESSIONS = True`, token from `get_token()`, rotated at login.
- Pre-login endpoints MUST accept `application/json` only. DRF's `SessionAuthentication` checks
  CSRF only for signed-in users, so protect these explicitly.
- SHOULD also reject unsafe requests with `Sec-Fetch-Site: cross-site`.
- `GET` MUST never change state.

## 5. CORS

- MUST send `Access-Control-Allow-Credentials: true` only to the exact app and admin origins, with
  that origin echoed back and `Vary: Origin`. No `*`, no suffix or regex matching.
- Admin endpoints MUST allow the admin origin only.
- The public site MUST NOT get credentialed access. It keeps non-credentialed CORS for its public
  endpoints.
- Allowed methods: `GET, POST, PUT, PATCH, DELETE, OPTIONS`. Allowed headers:
  `Content-Type, Accept, X-CSRFToken`. Expose `Retry-After`.
- SHOULD send `Access-Control-Max-Age: 7200` so browsers don't send a preflight before every call.
- MUST send the CORS headers on error responses too (401, 403, 429, 5xx), or the apps see a network
  failure.

## 6. API contract

| Endpoint                 | Behaviour                                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `POST user/v1/login/`    | Sets the cookie. Body: the same user fields as today (`id`, `role`, `is_active`, ...) plus `csrf_token`           |
| `GET user/v1/session/`   | New. Same body as login for a valid session, otherwise 401. The apps call it on every load                        |
| `POST user/v1/logout/`   | Revokes, expires the cookie, 204. Needs the CSRF token while a session exists; once it is gone, still answers 204 |
| `user/v1/login_refresh/` | Removed after the migration                                                                                       |

Error responses need a stable `code`:

| Case                               | Status | `code`              |
| ---------------------------------- | ------ | ------------------- |
| No session, expired or revoked     | 401    | `not_authenticated` |
| Missing or wrong CSRF token        | 403    | `csrf_failed`       |
| Signed in but not allowed          | 403    | `permission_denied` |
| Role doesn't belong to this origin | 403    | `role_not_allowed`  |
| Inactive account                   | 403    | `account_inactive`  |
| Rate limited (with `Retry-After`)  | 429    | `throttled`         |

- DRF's `SessionAuthentication` answers 403, not 401, for a missing session. This MUST be
  overridden: the apps use 401 to ask for sign-in.
- A refused sign-in (wrong role, inactive) MUST NOT create a session.
- Public endpoints, including shared scorecards, MUST work with no cookie and no CSRF token.

## 7. Hardening

- MUST rate limit sign-in, OTP send, OTP verify and password reset by account and by IP, with a
  limit on attempts per OTP.
- MUST answer sign-in and password-reset failures without revealing whether the account exists.
  Registration has to say an email is taken, so it relies on the rate limit instead.
- MUST send `Cache-Control: no-store` on authenticated responses, and HSTS on the API.
- MUST NOT log cookies, CSRF tokens, passwords or OTPs.
- SHOULD log sign-in, failed sign-in, logout and revocation with user, time, IP and user agent.
- MUST NOT use `Clear-Site-Data: "cookies"` on logout; it clears cookies for all of `letshyre.ai`.

## 8. Environments

`localhost` calling `api.letshyre.ai` is cross-site, so these cookies won't be sent. We need either
a backend that runs locally or a non-production API we can proxy to. Staging frontends and API MUST
share a registrable domain: a `.com` API with `.ai` frontends will not work. Production origins and
cookies MUST NOT be accepted by staging, or the reverse.

## 9. Migration

1. Backend accepts both cookie and Bearer. A cookie request needs CSRF; a Bearer request doesn't.
   A request carrying both is rejected.
2. Frontend switches to cookies. Existing users sign in once more.
3. Backend turns off Bearer for the web apps, revokes all outstanding refresh tokens and removes
   `login_refresh/`. Non-browser clients (question 2) keep a separate token flow.

Do not leave step 1 running: the old tokens stay stealable until step 3.

## 10. Done when

- [ ] No token appears in any response body or in browser storage.
- [ ] The cookie has exactly the attributes in section 2.
- [ ] An unsafe request without `X-CSRFToken` gets 403 `csrf_failed`.
- [ ] An unsafe request from the marketing origin or an unknown origin is refused.
- [ ] An app session is rejected on admin endpoints, and the reverse.
- [ ] A cookie copied before logout or password reset gets 401 afterwards.
- [ ] Idle and absolute timeouts are covered by tests.
- [ ] Signing in to admin and app in one browser keeps both sessions.
- [ ] Sign-in survives a reload in Chrome, Firefox and Safari.
- [ ] In Safari, a user active every few days is still signed in after 10 days.

## Later, not part of this release

- MFA for admin accounts (passkeys or TOTP).
- [Device Bound Session Credentials](https://developer.chrome.com/docs/web-platform/device-bound-session-credentials),
  which ties a session to the device. Chrome on Windows supports it today.

## Only if Simple JWT must stay

Everything above still applies, with these changes: both tokens go in `HttpOnly` cookies, never the
body; access lives 5 to 15 minutes; refresh rotates on every use, and reuse of an old one revokes the
whole family (allow a few seconds for parallel tabs); revocation is checked server-side; and a
refresh endpoint remains, protected by CSRF.

## What the frontend will change

Send `credentials: "include"` (and `withCredentials` on uploads), attach `X-CSRFToken`, call
`user/v1/session/` on load, and delete token storage and refresh. All tabs now share one cookie, so
signing in as someone else in one tab changes who the other tabs act as; the apps will tell the
other tabs (using the `id` from login) and reload them. This replaces the target in
[token-storage.md](token-storage.md), which kept the access token in memory: a script injected into
the page could have called refresh and read it.

## References

- [RFC 10017, OAuth 2.0 for Browser-Based Applications](https://www.rfc-editor.org/rfc/rfc10017.html)
  (August 2026), cookie rules in section 6.1.3.2
- [NIST SP 800-63B-4, session management](https://pages.nist.gov/800-63-4/sp800-63b/session/) and
  [timeouts](https://pages.nist.gov/800-63-4/sp800-63b/aal/)
- [OWASP CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Django CSRF](https://docs.djangoproject.com/en/6.1/ref/csrf/)
- [WebKit: CNAME cloaking defence](https://webkit.org/blog/11338/cname-cloaking-and-web-privacy/)
