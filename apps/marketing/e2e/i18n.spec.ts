import { readFileSync } from "node:fs"
import { LOCALES } from "@workspace/i18n"

import { isReviewed } from "../app/lib/pages.ts"
import { axe, expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"
import { PAGES, RTL } from "./pages.ts"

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

if (process.env.I18N_PREVIEW === "1") {
  test("registration keeps the marketing language and sends changes back", async ({
    page,
    context,
  }) => {
    await page.goto("/ta/pricing")
    const register = page.locator('a[href*="/employer/register"]').first()
    await expect(register).toHaveAttribute(
      "href",
      "http://localhost:5175/employer/register?lang=ta"
    )
    await context.clearCookies({ name: "lh_locale" })
    await register.click()
    await expect(page).toHaveURL("http://localhost:5175/employer/register")
    await expect(page.locator("html")).toHaveAttribute("lang", "ta")
    const email = page.locator("input[type=email]")
    await email.fill("priya@example.org")
    await page.getByRole("button", { name: /Tamil/ }).click()
    await page.locator('a[hreflang="de"]').click()
    await expect(page.locator("html")).toHaveAttribute("lang", "de")
    await expect(email).toHaveValue("priya@example.org")
    await page.goto("/")
    await expect(page).toHaveURL(/\/de$/)
  })
}

test.describe("localized mobile pages", () => {
  test.use({ viewport: { width: 360, height: 780 } })
  for (const path of [
    "/ml",
    "/ta",
    "/ml/pricing",
    "/ta/pricing",
    "/ar/pricing",
    "/ur/pricing",
    "/de/pricing",
    "/en/pricing",
  ]) {
    test(
      path +
        " fits a phone" +
        (path.endsWith("/pricing") ? " and uses localized metadata" : ""),
      async ({ page }) => {
        const lang = path.slice(1, 3)
        await page.goto(path)
        const html = page.locator("html")
        await expect(html).toHaveAttribute("lang", lang)
        await expect(html).toHaveAttribute("dir", RTL.has(lang) ? "rtl" : "ltr")
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
        await page.evaluate(async () => {
          await document.fonts.ready
        })
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth)
        ).toBe(360)
        if (!path.endsWith("/pricing")) return
        const { meta } = JSON.parse(
          readFileSync(
            new URL(
              "../app/locales/" + lang + "/pricing.json",
              import.meta.url
            ),
            "utf8"
          )
        ) as { meta: { title: string; description: string } }
        await expect(page).toHaveTitle(meta.title)
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          meta.description
        )
        const canonical = await page
          .locator('link[rel="canonical"]')
          .getAttribute("href")
        if (!canonical) throw new Error("Missing canonical URL")
        expect(new URL(canonical).pathname).toBe(path)
        const alternates = page.locator('link[rel="alternate"][hreflang]')
        if (!isReviewed(lang)) {
          await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
            "content",
            /noindex/
          )
          await expect(alternates).toHaveCount(0)
        } else {
          await expect(
            page.locator('link[hreflang="' + lang + '"]')
          ).toHaveAttribute("href", canonical)
          await expect(
            page.locator('link[hreflang="x-default"]')
          ).toHaveAttribute("href", new URL("/en/pricing", canonical).href)
        }
      }
    )
  }
})

test.describe("long words on the home page", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "sizes are set per test, and one engine's measurements are enough"
  )
  test.use({ axeAtEnd: false })

  const SCREENS = [
    { width: 320, height: 640 },
    { width: 360, height: 780 },
    { width: 768, height: 1024 },
    { width: 1024, height: 680 },
    { width: 1024, height: 768 },
    { width: 1280, height: 680 },
    { width: 1280, height: 720 },
    { width: 1920, height: 930 },
  ]

  for (const lang of ["en", "hi", "bn", "te", "kn", "ta", "ml", "id", "it"]) {
    test(`fit their headings in ${lang}`, async ({ page }) => {
      await page.goto(`/${lang}`)
      // the journey's cards load after hydration
      await expect(page.locator("main li [data-nosnippet]")).toHaveCount(4)
      for (const size of SCREENS) {
        await page.setViewportSize(size)
        await expect
          .poll(() => page.evaluate(headingProblems), {
            message: `${size.width}x${size.height}`,
          })
          .toEqual([])
      }
    })
  }
})

test.describe("long words on the pricing page", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "sizes are set per test, and one engine's measurements are enough"
  )
  test.use({ axeAtEnd: false })

  for (const lang of ["en", "ar", "de", "kn", "ml", "ru", "ta", "te"]) {
    test(`stay inside their cards and columns in ${lang}`, async ({ page }) => {
      await page.goto(`/${lang}/pricing`)
      for (const width of [320, 360, 640, 768, 1024, 1280, 1920]) {
        await page.setViewportSize({ width, height: 800 })
        await expect
          .poll(() => page.evaluate(textPastItsBox), { message: `${width}px` })
          .toEqual([])
      }
    })
  }
})

test.describe("long words on the contact page", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "sizes are set per test, and one engine's measurements are enough"
  )
  test.use({ axeAtEnd: false })

  for (const lang of ["ar", "fr", "ml", "pt", "ta", "te"]) {
    test(`keep the form on screen in ${lang}`, async ({ page }) => {
      await page.goto(`/${lang}/contact`)
      const form = page.locator("main form")
      const email = page.locator("main section").first().locator(".truncate")
      for (const width of [320, 360, 390, 768]) {
        await page.setViewportSize({ width, height: 800 })
        const box = await form.boundingBox()
        expect(box?.x, `${width}px`).toBeGreaterThanOrEqual(16)
        expect((box?.x ?? 0) + (box?.width ?? 0), `${width}px`).toBeLessThan(
          width - 15
        )
        expect(
          await email.evaluate((el) => el.scrollWidth - el.clientWidth),
          `${width}px`
        ).toBe(0)
      }
    })
  }
})

/** Text wider than its plan card, button, badge, table or footer column. */
async function textPastItsBox() {
  await document.fonts.ready
  const boxes = document.querySelectorAll(
    "main :is([data-slot=card], [data-slot=card] a, [data-slot=badge], [data-slot=table-container]), footer nav > div"
  )
  return [...boxes].flatMap((box) => {
    const { left, right } = box.getBoundingClientRect()
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
    const past: string[] = []
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      if (
        !node.parentElement?.checkVisibility() ||
        node.parentElement.closest(".sr-only")
      )
        continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const text = range.getBoundingClientRect()
      if (text.width && (text.left < left - 1 || text.right > right + 1))
        past.push(node.data)
    }
    return past
  })
}

/** Hero words split across lines, headings wider than their column, and pinned scenes taller than their stage. */
async function headingProblems() {
  await document.fonts.ready
  const problems: string[] = []
  const textNodes = (root: Element) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const nodes: Text[] = []
    while (walker.nextNode()) nodes.push(walker.currentNode as Text)
    return nodes
  }

  const hero = document.querySelector("main h1")
  if (!hero) return ["no hero heading"]
  for (const node of textNodes(hero)) {
    for (const word of node.data.matchAll(/\S+/g)) {
      const range = document.createRange()
      range.setStart(node, word.index)
      range.setEnd(node, word.index + word[0].length)
      const lines = new Set(
        [...range.getClientRects()]
          .filter((rect) => rect.width > 1)
          .map((rect) => Math.round(rect.top))
      )
      if (lines.size > 1) problems.push(`split: ${word[0]}`)
    }
  }

  const [logo, firstLink] = [
    ...document.querySelectorAll("header a[href]"),
  ].filter((link) => link.checkVisibility())
  if (logo && firstLink) {
    const a = logo.getBoundingClientRect()
    const b = firstLink.getBoundingClientRect()
    if (a.right > b.left + 1) problems.push("header links cover the logo")
  }

  for (const heading of document.querySelectorAll("main :is(h1, h2, h3)")) {
    if (
      heading.checkVisibility() &&
      heading.scrollWidth > heading.clientWidth + 1
    )
      problems.push(`overflows: ${heading.textContent}`)
  }

  for (const stage of document.querySelectorAll("main section > div")) {
    const { position, overflowY } = getComputedStyle(stage)
    if (position !== "sticky" || overflowY !== "hidden") continue
    const { bottom } = stage.getBoundingClientRect()
    // text taller than the photo scene pushes its photos off centre
    const scene = stage.querySelector(":scope > :has(> div > h2):has(> ol)")
    if (scene && scene.scrollHeight > scene.clientHeight + 1)
      problems.push(`too tall: ${scene.querySelector("h2")?.textContent}`)
    for (const card of stage.querySelectorAll("li [data-nosnippet]")) {
      // English keeps its cards even where they run past the panel
      if (document.documentElement.lang === "en") break
      const box = card.getBoundingClientRect()
      const panel = card.closest("li")?.getBoundingClientRect()
      const column = card.closest("li > div")?.getBoundingClientRect()
      if (!panel || !column) continue
      const hidden = box.left >= column.right || box.right <= column.left
      if (!hidden && box.bottom > panel.bottom)
        problems.push(`card past its panel: ${card.ariaLabel}`)
    }
    for (const node of textNodes(stage)) {
      // the resume illustration is a picture to readers, and sr-only text has no visible box
      if (
        !node.data.trim() ||
        node.parentElement?.closest(".sr-only, [role=img]")
      )
        continue
      const range = document.createRange()
      range.selectNodeContents(node)
      if (range.getBoundingClientRect().bottom > bottom + 2)
        problems.push(`cut off: ${node.data}`)
    }
  }
  return problems
}
