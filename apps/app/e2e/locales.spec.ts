import { expect, test } from "./fixtures"

// Needs a build with these locales (I18N_PREVIEW=1); an English-only build skips it.
// Malayalam has the longest text, so it catches most overflow.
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
      await context.addCookies([
        { name: "lh_locale", value: lang, url: "http://localhost" },
      ])
      if (signedIn) await signInAs("employer")
      await page.goto(path)

      const heading = page.getByRole("heading", { level: 1 })
      await expect(heading).toBeVisible()
      test.skip(
        (await page.locator("html").getAttribute("lang")) !== lang,
        `this build doesn't ship ${lang}`
      )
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
