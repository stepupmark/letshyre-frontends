import type { Route } from "@playwright/test"

import { expect, reply, test } from "./fixtures"
import { MOCKS } from "./mocks"

const PAYMENTS = "/payment/v1/employer/payments/history/"
const COUPONS = "/user/v1/admin/coupon/management/"

const coupon = (id: number) => ({
  id,
  code: `CODE${id}`,
  discount_type: "flat",
  discount_value: "100.00",
  usage_limit: 10,
  used_count: 0,
  start_date: "2026-01-01T00:00:00Z",
  end_date: "2030-01-01T00:00:00Z",
})

test("a typed date filters once it is whole, and Back undoes it", async ({
  page,
  api,
  signIn,
}) => {
  const starts: (string | null)[] = []
  const payments = MOCKS[`GET ${PAYMENTS}`] as Record<string, unknown>
  await api({
    ...MOCKS,
    [`GET ${PAYMENTS}`]: async (route: Route) => {
      starts.push(new URL(route.request().url()).searchParams.get("start_date"))
      await reply(route, payments)
    },
  })
  await signIn()
  await page.goto("/dashboard/payments")

  await page.getByRole("button", { name: "Filters" }).click()
  const from = page.getByLabel("From date")
  await from.click({ position: { x: 14, y: 14 } })
  // the same day and month, because the order follows the locale
  await page.keyboard.type("11112026", { delay: 60 })
  await expect(from).toHaveValue("2026-11-11")
  await expect(page).toHaveURL(/from=2026-11-11/)
  await expect.poll(() => starts.at(-1)).toBe("2026-11-11")
  expect(new Set(starts)).toEqual(new Set([null, "2026-11-11"]))

  await page.getByLabel("To date").fill("2026-11-01")
  await expect(page.getByRole("alert")).toContainText("before the start date")
  await expect(page).not.toHaveURL(/to=/)

  await page.keyboard.press("Escape")
  await page.goBack()
  await expect(page).toHaveURL(/\/dashboard\/payments$/)
})

test("editing the middle of a search keeps the cursor there", async ({
  page,
  api,
  signIn,
}) => {
  await api(MOCKS)
  await signIn()
  await page.goto("/dashboard/payments")

  const search = page.getByRole("searchbox")
  await search.pressSequentially("nothwind", { delay: 20 })
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowLeft")
  await page.keyboard.type("XY", { delay: 40 })
  await expect(search).toHaveValue("notXYhwind")
  await expect(page).toHaveURL(/q=notXYhwind/)
})

test("deleting the last row of a page goes back to the page before", async ({
  page,
  api,
  signIn,
}) => {
  const coupons = Array.from({ length: 11 }, (_, i) => coupon(i + 1))
  await api({
    [`GET ${COUPONS}`]: async (route) => {
      const url = new URL(route.request().url())
      const current = Number(url.searchParams.get("page") ?? 1)
      const pages = Math.ceil(coupons.length / 10)
      if (current > pages)
        return reply(route, { message: "Invalid page." }, 404)
      return reply(route, {
        success: true,
        data: {
          count: coupons.length,
          total_pages: pages,
          current_page: current,
          results: coupons.slice((current - 1) * 10, current * 10),
        },
      })
    },
    "DELETE /user/v1/admin/coupon/detail/11/": async (route) => {
      coupons.pop()
      await reply(route, { success: true })
    },
  })
  await signIn()
  await page.goto("/dashboard/coupons")
  await page.getByRole("button", { name: "Next page" }).click()

  await page.getByRole("button", { name: "Actions for CODE11" }).click()
  await page.getByRole("menuitem", { name: "Delete" }).click()
  await page.getByRole("button", { name: "Delete" }).click()
  await expect(page.getByText("CODE10", { exact: true })).toBeVisible()
  await expect(page.getByText("Page 1 of 1")).toBeVisible()
})
