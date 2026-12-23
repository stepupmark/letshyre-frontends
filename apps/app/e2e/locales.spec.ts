import { readFileSync } from "node:fs"
import type { Page } from "@playwright/test"
import { LOCALES, type Locale } from "@workspace/i18n"

import en from "../app/locales/en/auth.json" with { type: "json" }
import reviewed from "../app/locales/reviewed.json" with { type: "json" }
import ur from "../app/locales/ur/billing.json" with { type: "json" }
import urCommon from "../app/locales/ur/common.json" with { type: "json" }
import { expect, fixture, reply, test, watch } from "./fixtures"

const preview = process.env.I18N_PREVIEW === "1"
const expected = preview
  ? LOCALES
  : LOCALES.filter((lang) => reviewed.includes(lang))

test.use({ viewport: { width: 360, height: 780 } })

async function checkPage(page: Page, lang: Locale, title: string) {
  const heading = page.getByRole("heading", { level: 1 })
  await expect(heading).toBeVisible()
  await expect(heading).toHaveText(title)
  await expect(page.locator("html")).toHaveAttribute("lang", lang)
  await expect(page.locator("html")).toHaveAttribute(
    "dir",
    ["ar", "ur"].includes(lang) ? "rtl" : "ltr"
  )
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360
  )
}

for (const lang of expected) {
  test(
    lang + " employer sign-in uses the selected language on mobile",
    async ({ page, context }) => {
      const problems = watch(page)
      await context.addCookies([
        { name: "lh_locale", value: lang, url: "http://localhost" },
      ])
      await page.goto("/employer/sign-in")
      const { signIn } = JSON.parse(
        readFileSync(
          new URL("../app/locales/" + lang + "/auth.json", import.meta.url),
          "utf8"
        )
      ) as typeof en
      await checkPage(
        page,
        lang,
        signIn.employer.title + " " + signIn.employer.accent
      )
      expect(problems).toEqual([])
    }
  )

  if (!["hi", "ml", "ar"].includes(lang)) continue
  for (const route of ["dashboard", "invitations", "billing"]) {
    test(
      lang + " employer " + route + " fits a phone and is translated",
      async ({ page, signInAs }) => {
        const problems = watch(page)
        await signInAs("employer")
        await page.goto("/employer/" + route + "?lang=" + lang)
        const { title } = JSON.parse(
          readFileSync(
            new URL(
              "../app/locales/" + lang + "/" + route + ".json",
              import.meta.url
            ),
            "utf8"
          )
        ) as { title: string }
        await checkPage(page, lang, title)
        expect(problems).toEqual([])
      }
    )
  }
}

if (!preview) {
  const unavailable = LOCALES.find((lang) => !reviewed.includes(lang))
  if (unavailable)
    test("unreviewed links fall back without replacing the saved language", async ({
      page,
      context,
    }) => {
      await context.addCookies([
        { name: "lh_locale", value: unavailable, url: "http://localhost" },
      ])
      await page.goto("/employer/sign-in?lang=" + unavailable)
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        en.signIn.employer.title
      )
      await expect(page.locator("html")).toHaveAttribute("lang", "en")
      await expect(page).toHaveURL(/\/employer\/sign-in$/)
      expect(
        (await context.cookies()).find((c) => c.name === "lh_locale")?.value
      ).toBe(unavailable)
    })
}

if (expected.some((lang) => lang === "ur"))
  test("Urdu checkout describes a rejected coupon in the selected language", async ({
    page,
    api,
    signInAs,
  }) => {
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
              ? {
                  code,
                  applied: false,
                  error_message:
                    code === "EXPIRED" ? "Expired coupon" : "Not for this plan",
                }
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
    await expect(input).toHaveAccessibleDescription(urCommon.validation.expired)
    await expect(dialog).not.toContainText("Expired coupon")

    await input.fill("OTHER")
    await dialog.getByRole("button", { name: coupon.apply }).click()
    await expect(dialog).toContainText(coupon.rejected)
    await expect(
      dialog.getByText("Not for this plan", { exact: true })
    ).toHaveAttribute("lang", "en")
  })
