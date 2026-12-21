import { axe, expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"
import { PAGES } from "./pages.ts"

const LOCALES =
  "en hi fr ja ar te ta es nl ru kn ml ur bn de pt it ko id".split(" ")

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test.describe("untranslated pages", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "server behaviour")

  test("are 404s, with no redirect to English", async ({ request }) => {
    const missing = PAGES.filter((p) => p.lang === "en").flatMap(
      ({ path, alternates }) =>
        LOCALES.filter((l) => !alternates.has(l)).map((l) =>
          path.replace(/^\/en/, `/${l}`)
        )
    )
    test.skip(missing.length === 0, "every page is translated")
    for (const path of missing.slice(0, 5)) {
      const res = await request.get(path, { maxRedirects: 0 })
      expect(res.status(), path).toBe(404)
    }
  })
})

test.describe("language menu", () => {
  test.use({ axeAtEnd: false })

  test.beforeEach(async ({ page }) => {
    await page.goto("/en/pricing?utm_source=demo#plans")
    await page
      .getByRole("contentinfo")
      .getByRole("button", { name: /language/i })
      .click()
    await expect(page.getByRole("dialog")).toBeVisible()
  })

  test("is accessible when open", async ({ page }) => {
    // the popup sits over the footer links, which axe would count as tiny targets
    await axe(page, "[role=dialog]")
  })

  test("switches language without losing the query or anchor", async ({
    page,
    context,
  }) => {
    await page.getByRole("dialog").locator('a[hreflang="hi"]').click()
    await expect(page).toHaveURL(/\/hi\/pricing\?utm_source=demo#plans$/)
    const cookies = await context.cookies()
    expect(cookies.find((c) => c.name === "lh_locale")?.value).toBe("hi")
  })
})

// Malayalam and Tamil have the longest words, so they show overflow first
test.describe("long scripts at phone width", () => {
  test.use({ viewport: { width: 360, height: 780 } })

  for (const path of ["/ml", "/ml/pricing", "/ta", "/ta/pricing"]) {
    test(`${path} doesn't scroll sideways`, async ({ page }) => {
      test.skip(!PAGES.some((p) => p.path === path), `${path} isn't built`)
      await page.goto(path)
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        path.slice(1, 3)
      )
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
      expect(overflow).toBe(0)
    })
  }
})
