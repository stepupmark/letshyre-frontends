import type { Page } from "@playwright/test"

import { axe, expect, fixture, reply, test, USERS } from "./fixtures"

const signedIn = (user: Record<string, unknown>) => ({
  success: true,
  data: { access_token: "e2e-access", ...user },
})

const enterCode = async (page: Page) => {
  await page.getByLabel("6-digit code").fill("123456")
}

test("an employer page asks employers to sign in and returns to it", async ({
  page,
  api,
}) => {
  await api({
    "POST /user/v1/login_cookie/": async (route) => {
      const { password } = route.request().postDataJSON() as {
        password: string
      }
      await (password === "right-password"
        ? reply(route, signedIn(USERS.employer))
        : reply(route, { success: false, message: "Invalid credentials" }, 400))
    },
  })

  await page.goto("/employer/dashboard")
  await expect(page).toHaveURL(
    `/employer/sign-in?next=${encodeURIComponent("/employer/dashboard")}`
  )
  await expect(
    page.getByRole("heading", { name: "Welcome back, hiring team" })
  ).toBeVisible()
  await axe(page)

  await page.getByLabel("Work email").fill("employer@test.in")
  await page.getByLabel("Password", { exact: true }).fill("wrong")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page.getByRole("alert")).toContainText(
    "That email and password don't match"
  )
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused()

  await page.getByLabel("Password", { exact: true }).fill("right-password")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL("/employer/dashboard")
})

test("a job seeker on the employer page gets the same error as a wrong password", async ({
  page,
  api,
}) => {
  await api({
    "POST /user/v1/login_cookie/": (route) =>
      reply(route, signedIn(USERS.candidate)),
    "POST /user/v1/logout_cookie/": (route) => reply(route, {}),
  })

  await page.goto("/employer/sign-in")
  await page.getByLabel("Work email").fill("candidate@test.in")
  await page.getByLabel("Password", { exact: true }).fill("password")
  await page.getByRole("button", { name: "Sign in" }).click()

  await expect(page.getByRole("alert")).toContainText(
    "That email and password don't match"
  )
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused()
  expect(await page.evaluate(() => localStorage.getItem("user"))).toBeNull()
})

test("an employer registers, verifies email and mobile, and lands on onboarding", async ({
  page,
  api,
}) => {
  let registered: Record<string, unknown> = {}
  let emailCodeRequest: Record<string, unknown> = {}
  let smsSent = 0
  await api({
    "POST /commonapp/v1/send_otp/": async (route) => {
      emailCodeRequest = route.request().postDataJSON() as Record<
        string,
        unknown
      >
      await reply(route, {
        success: true,
        data: { otp_session_key: "email-key" },
      })
    },
    "POST /commonapp/v1/verify_otp/": (route) =>
      reply(route, { success: true }),
    "POST /commonapp/v1/mobile_send_otp/": (route) =>
      reply(route, {
        success: true,
        data: { otp_session_key: `mobile-key-${String(++smsSent)}` },
      }),
    "POST /commonapp/v1/mobile_verify_otp/": (route) =>
      reply(route, { success: true }),
    "POST /user/v1/user_register/": async (route) => {
      registered = route.request().postDataJSON() as Record<string, unknown>
      await reply(route, { success: true })
    },
    "POST /user/v1/login_cookie/": (route) =>
      reply(route, signedIn(USERS.employerNew)),
    "GET /user/v1/employer_profile/": (route) =>
      reply(route, { data: { kyc: null } }),
  })

  await page.goto("/get-started")
  await page.getByRole("link", { name: /I'm hiring/ }).click()
  await expect(page).toHaveURL("/employer/register")

  await page.getByLabel("Full name").fill("Priya Shah")
  await page.getByLabel("Work email").fill("priya@acme.in")
  // a refresh or a language switch keeps what was typed
  await page.reload()
  await expect(page.getByLabel("Work email")).toHaveValue("priya@acme.in")
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByText("We sent it to p••••@acme.in.")).toBeVisible()
  expect(emailCodeRequest).toEqual({
    email: "priya@acme.in",
    otp_type: "Registration",
    role: "Employer",
  })
  await axe(page)
  await enterCode(page)

  await expect(
    page.getByRole("heading", { name: "Add your mobile number" })
  ).toBeVisible()
  // a refresh keeps the place and what was entered
  await page.reload()
  await expect(
    page.getByRole("heading", { name: "Add your mobile number" })
  ).toBeVisible()
  await page.getByLabel("Mobile number").fill("+91 98765 43210")
  await page.getByRole("button", { name: "Send code" }).click()
  await enterCode(page)
  await expect(
    page.getByRole("heading", { name: "Set a password" })
  ).toBeVisible()

  // the server takes each code once, so going back means new codes
  await page.getByRole("button", { name: "Back" }).click()
  await expect(page.getByLabel("Mobile number")).toHaveValue("9876543210")
  await expect(page.getByLabel("6-digit code")).toBeHidden()
  await page.getByRole("button", { name: "Back" }).click()

  await page.getByLabel("Work email").fill("priya@acme.co")
  await page.getByRole("button", { name: "Continue" }).click()
  await enterCode(page)
  await expect(page.getByLabel("Mobile number")).toHaveValue("9876543210")
  await page.getByRole("button", { name: "Send code" }).click()
  expect(smsSent).toBe(2)
  await enterCode(page)

  await page.getByLabel("Password", { exact: true }).fill("Long-Passw0rd")
  await page.getByLabel("Confirm password").fill("Long-Passw0rd")
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(
    page.getByText("Agree to the terms to create your account")
  ).toBeVisible()
  await page.getByRole("checkbox").check()
  await page.getByRole("button", { name: "Create account" }).click()

  await expect(page).toHaveURL("/employer/onboarding")
  expect(registered).toMatchObject({
    role: "Employer",
    name: "Priya Shah",
    email: "priya@acme.co",
    emailOtpSessionKey: "email-key",
    phone_number: "9876543210",
    mobileOtpSessionKey: "mobile-key-2",
    agreed_to_terms: true,
  })
  const stored = await page.evaluate(() => JSON.stringify(sessionStorage))
  expect(stored).not.toContain("Long-Passw0rd")
})

test("registration explains why an email was refused, under the email field", async ({
  page,
  api,
}) => {
  await api({
    "POST /commonapp/v1/send_otp/": async (route) => {
      const { email } = route.request().postDataJSON() as { email: string }
      await (email === "priya@gmail.com"
        ? reply(
            route,
            {
              message:
                "Employer registration requires a company domain email address.",
            },
            400
          )
        : // some refusals arrive as a 200 with only a message
          reply(route, {
            message: "An account with this email already exists.",
          }))
    },
  })

  await page.goto("/employer/register")
  await page.getByLabel("Full name").fill("Priya Shah")
  const email = page.getByLabel("Work email")

  await email.fill("priya@gmail.com")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(email).toHaveAccessibleDescription(
    /Use your company email address/
  )
  await expect(email).toBeFocused()
  await expect(page.getByText("We couldn't send the code")).toHaveCount(0)

  await email.fill("priya@acme.in")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(email).toHaveAccessibleDescription(
    /An account with this email already exists/
  )
  await expect(
    page.getByRole("link", { name: "Sign in instead" })
  ).toBeVisible()
  await expect(page).toHaveURL("/employer/register")
})

test("a forgotten password is reset with an email code", async ({
  page,
  api,
}) => {
  let reset: Record<string, unknown> = {}
  await api({
    "POST /commonapp/v1/send_otp/": (route) =>
      reply(route, { success: true, data: { otp_session_key: "reset-key" } }),
    "POST /commonapp/v1/verify_otp/": (route) =>
      reply(route, { success: true }),
    "POST /user/v1/forgot_password/": async (route) => {
      reset = route.request().postDataJSON() as Record<string, unknown>
      await reply(route, { success: true })
    },
  })

  await page.goto("/candidate/sign-in")
  await page.getByRole("link", { name: "Forgot password?" }).click()
  await expect(
    page.getByRole("heading", { name: "Reset your password" })
  ).toBeVisible()
  await page.getByLabel("Email").fill("asha@test.in")
  await page.getByRole("button", { name: "Send code" }).click()
  await enterCode(page)
  await page.getByLabel("New password").fill("New-Passw0rd-1")
  await page.getByLabel("Confirm password").fill("New-Passw0rd-1")
  await page.getByRole("button", { name: "Save password" }).click()

  await expect(page).toHaveURL("/candidate/sign-in")
  await expect(page.getByText("Your password is changed.")).toBeVisible()
  await expect(page.getByLabel("Email")).toHaveValue("asha@test.in")
  expect(reset).toMatchObject({
    email: "asha@test.in",
    otp_session_key: "reset-key",
    new_password: "New-Passw0rd-1",
  })
})

test("an unknown email on forgot password looks like a sent code", async ({
  page,
  api,
}) => {
  let verified = false
  await api({
    "POST /commonapp/v1/send_otp/": (route) =>
      reply(
        route,
        {
          success: false,
          message: "No account found with this email address.",
        },
        400
      ),
    "POST /commonapp/v1/verify_otp/": async (route) => {
      verified = true
      await reply(route, { success: true })
    },
  })

  await page.goto("/forgot-password")
  await page.getByLabel("Email").fill("nobody@test.in")
  await page.getByRole("button", { name: "Send code" }).click()

  await expect(
    page.getByRole("heading", { name: "Check your email" })
  ).toBeVisible()
  await enterCode(page)
  await expect(page.getByRole("alert")).toContainText("That code isn't right")
  expect(verified).toBe(false)
})

test("when the session ends, signing in again keeps the open page", async ({
  page,
  api,
  signInAs,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "session handling is browser-independent"
  )
  let expired = true
  await api({
    "GET /payment/v1/employer_credits/": (route) =>
      expired
        ? reply(route, { detail: "token expired" }, 401)
        : reply(route, { success: true, data: { available_credits: 12 } }),
    "POST /user/v1/login_refresh_cookie/": (route) =>
      reply(route, { detail: "refresh expired" }, 401),
    "POST /user/v1/login_cookie/": async (route) => {
      expired = false
      await reply(route, signedIn(USERS.employer))
    },
  })
  await signInAs("employer")
  await page.goto("/employer/dashboard")

  const dialog = page.getByRole("dialog", { name: "Sign in to continue" })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel("Email")).toHaveValue("employer@test.in")
  await dialog.getByLabel("Password", { exact: true }).fill("password")
  await dialog.getByRole("button", { name: "Sign in" }).click()

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL("/employer/dashboard")
  await expect(page.getByRole("link", { name: "12 credits" })).toBeVisible()
})

test("a candidate whose session ended on load is asked to sign in", async ({
  page,
  api,
  signInAs,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "session handling is browser-independent"
  )
  let expired = true
  await api({
    "POST /user/v1/candidate_profile/": (route) =>
      expired
        ? reply(route, { detail: "token expired" }, 401)
        : reply(route, fixture("user.v1.candidate_profile.json")),
    "POST /user/v1/login_refresh_cookie/": (route) =>
      reply(route, { detail: "refresh expired" }, 401),
    "POST /user/v1/login_cookie/": async (route) => {
      expired = false
      await reply(route, signedIn(USERS.candidate))
    },
  })
  await signInAs("candidate")
  await page.goto("/candidate/applications")

  const dialog = page.getByRole("dialog", { name: "Sign in to continue" })
  await expect(dialog).toBeVisible()
  await dialog.getByLabel("Password", { exact: true }).fill("password")
  await dialog.getByRole("button", { name: "Sign in" }).click()

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL("/candidate/applications")
})

test("an account that can't load can be opened by signing in again or reconnecting", async ({
  page,
  context,
  api,
  signInAs,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "session handling is browser-independent"
  )
  let blocked = true
  let hold = false
  await api({
    "POST /user/v1/candidate_profile/": async (route) => {
      await expect.poll(() => hold).toBe(false)
      await (blocked
        ? reply(route, { detail: "no token" }, 401)
        : reply(route, fixture("user.v1.candidate_profile.json")))
    },
    // what a blocked preflight looks like to the page
    "POST /user/v1/login_refresh_cookie/": (route) => route.abort(),
    "POST /user/v1/login_cookie/": async (route) => {
      blocked = false
      await reply(route, signedIn(USERS.candidate))
    },
  })
  await signInAs("candidate")
  await page.goto("/candidate/applications")
  await expect(
    page.getByRole("heading", { name: "We couldn't load your account" })
  ).toBeVisible()
  await axe(page)

  hold = true
  const retry = page.getByRole("button", { name: "Try again" })
  await retry.click()
  await expect(retry).toBeDisabled()
  hold = false
  await expect(retry).toBeEnabled()

  await page.getByRole("button", { name: "Sign in again" }).click()
  const dialog = page.getByRole("dialog", { name: "Sign in to continue" })
  await dialog.getByLabel("Password", { exact: true }).fill("password")
  await dialog.getByRole("button", { name: "Sign in" }).click()
  await expect(
    page.getByRole("heading", { name: "Applications" })
  ).toBeVisible()

  blocked = true
  await page.reload()
  await expect(
    page.getByRole("heading", { name: "We couldn't load your account" })
  ).toBeVisible()
  await context.setOffline(true)
  await expect(
    page.getByRole("heading", { name: "You're offline" })
  ).toBeVisible()
  blocked = false
  await context.setOffline(false)
  await expect(
    page.getByRole("heading", { name: "Applications" })
  ).toBeVisible()
})
