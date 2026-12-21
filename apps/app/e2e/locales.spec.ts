import ur from "../app/locales/ur/billing.json" with { type: "json" }
import { appLocales } from "../scripts/locales"
import { expect, fixture, reply, test } from "./fixtures"

const { shipped } = appLocales()
const LOCALES = [
  { lang: "hi", dir: "ltr" },
  { lang: "ml", dir: "ltr" },
  { lang: "ar", dir: "rtl" },
] as const

const PAGES = [
  { path: "/employer/sign-in", signedIn: false },
  { path: "/employer/dashboard", signedIn: true },
  { path: "/employer/invitations", signedIn: true },
  { path: "/employer/billing", signedIn: true },
]

test.use({ viewport: { width: 360, height: 780 } })

for (const { lang, dir } of LOCALES) {
  for (const { path, signedIn } of PAGES) {
    test(`${lang} ${path} fits a phone and is translated`, async ({
      page,
      context,
      signInAs,
    }) => {
      test.skip(!shipped.includes(lang), "Locale unavailable in this build")
      await context.addCookies([
        { name: "lh_locale", value: lang, url: "http://localhost" },
      ])
      if (signedIn) await signInAs("employer")
      await page.goto(path)

      const heading = page.getByRole("heading", { level: 1 })
      await expect(heading).toBeVisible()
      await expect(page.locator("html")).toHaveAttribute("lang", lang)
      await expect(page.locator("html")).toHaveAttribute("dir", dir)
      await expect(heading).not.toHaveText(/[A-Za-z]{3}/)

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
      expect(overflow, "page scrolls sideways").toBe(0)
    })
  }
}

test("Urdu checkout describes a rejected coupon in the selected language", async ({
  page,
  api,
  signInAs,
}) => {
  test.skip(!shipped.includes("ur"), "Urdu unavailable in this build")
  const quote = fixture("payment.v1.employer.calculate-token-cost.json")
  await api({
    "GET /payment/v1/employer/calculate-token-cost/": (route) => {
      const code = new URL(route.request().url()).searchParams.get(
        "coupon_code"
      )
      return reply(route, {
        ...quote,
        data: {
          ...(quote.data as Record<string, unknown>),
          coupon: code
            ? { code, applied: false, error_message: "Expired coupon" }
            : null,
        },
      })
    },
  })
  await signInAs("employer")
  await page.goto("/employer/billing?checkout=25-credits&lang=ur")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const dialog = page.getByRole("dialog")
  const coupon = ur.checkout.coupon
  await dialog.getByRole("button", { name: coupon.toggle }).click()
  const input = dialog.getByLabel(coupon.label, { exact: true })
  await expect(input).toHaveAttribute("dir", "ltr")
  await input.fill("EXPIRED")
  await dialog.getByRole("button", { name: coupon.apply }).click()
  await expect(input).toHaveAccessibleDescription(coupon.rejected)
  await expect(dialog).not.toContainText("Expired coupon")
})
