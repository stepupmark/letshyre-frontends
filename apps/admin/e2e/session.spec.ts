import { CREDIT, expect, reply, test } from "./fixtures"

test("an expired session that can't be refreshed goes back to sign-in", async ({
  page,
  api,
  signIn,
}) => {
  let refreshed = 0
  await api({
    "GET /user/v1/admin/profile/": (route) =>
      reply(route, { detail: "Token expired" }, 401),
    "POST /user/v1/login_refresh_cookie/": async (route) => {
      refreshed++
      await reply(route, { detail: "Token is invalid" }, 401)
    },
  })
  await signIn()

  await page.goto("/dashboard/credits")

  await expect(page).toHaveURL("/sign-in?reason=expired")
  await expect(page.getByRole("alert")).toContainText("Your session expired")
  expect(refreshed).toBe(1)
  expect(await page.evaluate(() => localStorage.getItem("user"))).toBeNull()
})

test("a panel left idle ends the session on the server too", async ({
  page,
  api,
  signIn,
}) => {
  let closed = 0
  await api({
    "POST /user/v1/logout_cookie/": async (route) => {
      closed++
      await reply(route, { success: true })
    },
    "GET /finances/v1/credits_managment/": CREDIT,
  })
  await signIn()
  await page.addInitScript(() => {
    localStorage.setItem("last_activity", String(Date.now() - 31 * 60_000))
  })

  await page.goto("/dashboard/credits")

  await expect(page).toHaveURL("/sign-in?reason=idle")
  await expect.poll(() => closed).toBe(1)
  expect(await page.evaluate(() => localStorage.getItem("user"))).toBeNull()
})
