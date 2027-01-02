import { readFileSync } from "node:fs"
import { LOCALES } from "@workspace/i18n"

import type employerGuide from "../app/locales/en/employerGuide.json"
import type candidateGuide from "../app/locales/en/candidateGuide.json"
import { isReviewed, listedLocales } from "../app/lib/pages.ts"
import {
  alternatesOf,
  canonicalOf,
  jsonLdOf,
  metaOf,
  titleOf,
} from "../scripts/html.ts"
import { RTL } from "./pages.ts"
import { expect, test } from "./fixtures.ts"

export function testGuide(guide: "candidateGuide" | "employerGuide") {
  const slug = guide === "candidateGuide" ? "candidate-guide" : "employer-guide"
  const GUIDE = `/en/${slug}`
  const anchor =
    guide === "candidateGuide" ? "pass-the-checks" : "unlock-candidates"
  test("keeps the selected chapter when focusing the menu in landscape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 320 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(GUIDE + "#" + anchor)
    const nav = page.locator("main nav.sticky")
    const toggle = nav.locator("summary")
    const current = nav.locator('details a[aria-current="location"]')
    await expect(current).toHaveAttribute("href", "#" + anchor)
    await toggle.press("Enter")
    await expect(current).toBeInViewport()
    await current.press("Escape")
    await expect(toggle).toBeFocused()
    await expect(nav.locator("details")).toHaveJSProperty("open", false)
    await expect(current).toHaveAttribute("href", "#" + anchor)
  })

  test("switches to the same chapter in another language", async ({ page }) => {
    await page.goto(GUIDE + "?utm_source=demo#" + anchor)
    await page
      .getByRole("contentinfo")
      .getByRole("button", { name: /language/i })
      .click()
    await page.getByRole("dialog").locator('a[hreflang="ur"]').click()
    await expect(page).toHaveURL(
      new URL(`/ur/${slug}?utm_source=demo#${anchor}`, page.url()).href
    )
    await expect(page.locator(`#${anchor} h2`)).toBeInViewport()
  })

  test.describe(`localized ${slug}`, () => {
    test.skip(
      ({ browserName }) => browserName !== "chromium",
      "static HTML and responsive layout"
    )
    for (const lang of LOCALES) {
      const path = `/${lang}/${slug}`
      test(path, async ({ page }) => {
        const copy = JSON.parse(
          readFileSync(
            new URL(`../app/locales/${lang}/${guide}.json`, import.meta.url),
            "utf8"
          )
        ) as typeof candidateGuide | typeof employerGuide
        const response = await page.goto(path)
        if (!response) throw new Error(`No response for ${path}`)
        expect(response.status()).toBe(200)
        const html = await response.text()
        expect(titleOf(html)).toBe(copy.meta.title)
        expect(metaOf(html, "description")).toBe(copy.meta.description)
        const canonical = new URL(canonicalOf(html))
        expect(canonical.pathname).toBe(path)
        expect(metaOf(html, "og:url")).toBe(canonical.href)
        const alternates = alternatesOf(html)
        if (!isReviewed(lang)) {
          expect(metaOf(html, "robots")).toContain("noindex")
          expect(alternates.size).toBe(0)
        } else {
          for (const l of listedLocales(lang, LOCALES)) {
            expect(alternates.get(l)).toBe(
              new URL(`/${l}/${slug}`, canonical).href
            )
          }
          expect(alternates.get("x-default")).toBe(
            new URL(GUIDE, canonical).href
          )
        }
        const faq = jsonLdOf(html)
          .map(
            (block) =>
              JSON.parse(block) as {
                "@type": string
                mainEntity: { name: string }[]
              }
          )
          .find((item) => item["@type"] === "FAQPage")
        const questions = Object.values(copy.faq.items).map((item) => item.q)
        expect(faq?.mainEntity.map((q) => q.name)).toEqual(questions)
        await expect(page.locator("#questions summary")).toHaveText(questions)
        await expect(page.locator("html")).toHaveAttribute(
          "dir",
          RTL.has(lang) ? "rtl" : "ltr"
        )
        await expect(page.locator("html")).toHaveAttribute("lang", lang)
        await expect(
          page.getByRole("navigation", { name: copy.toc.label, exact: true })
        ).toBeVisible()
        await expect(
          page
            .locator("main")
            .getByRole("link", {
              name: "download" in copy ? copy.download : copy.pricing,
              exact: true,
            })
            .first()
        ).toHaveAttribute(
          "href",
          `/${lang}/${"download" in copy ? "download" : "pricing"}`
        )

        await page.emulateMedia({ reducedMotion: "reduce" })
        const nav = page.locator("main nav.sticky")
        const chapters = Object.values(copy.chapters).map((c) => c.title)
        await page.locator("#questions details").evaluateAll((items) => {
          for (const item of items) item.setAttribute("open", "")
        })
        for (const width of [
          320, 360, 375, 390, 414, 640, 768, 820, 1024, 1280, 1440, 1920,
        ]) {
          await page.setViewportSize({ width, height: 800 })
          const overflow = await page.evaluate(async () => {
            await document.fonts.ready
            return [
              ...document.querySelectorAll(
                "html, main [data-nosnippet], main h1, main h2, main summary"
              ),
            ]
              .filter((el) => el.scrollWidth > el.clientWidth + 1)
              .map((el) => el.tagName + " " + el.textContent.slice(0, 40))
          })
          expect(overflow, `${width}px`).toEqual([])
          if (width === 320) {
            for (const title of [...chapters, copy.toc.faq]) {
              const link = nav
                .locator("details a")
                .filter({ hasText: title })
                .first()
              const hash = await link.getAttribute("href")
              if (!hash) throw new Error(title)
              await page.locator(hash).evaluate((el) => {
                el.scrollIntoView({ behavior: "instant" })
              })
              await expect(nav.locator("summary span")).toHaveText(title)
              expect(
                await nav.locator('a[href="#main"]').evaluate((el) => {
                  const doc = document.documentElement
                  const rect = el.getBoundingClientRect()
                  return (
                    doc.scrollWidth <= doc.clientWidth + 1 &&
                    rect.left >= -1 &&
                    rect.right <= doc.clientWidth + 1
                  )
                }),
                title
              ).toBe(true)
            }
          }
        }
        await page.setViewportSize({ width: 320, height: 800 })
        const overflow = await page.evaluate(async () => {
          const root = document.documentElement
          root.style.fontSize = "200%"
          await document.fonts.ready
          const extra = root.scrollWidth - root.clientWidth
          root.style.removeProperty("font-size")
          return extra
        })
        expect(overflow, "200% text at 320px").toBeLessThanOrEqual(1)
      })
    }
  })
}
