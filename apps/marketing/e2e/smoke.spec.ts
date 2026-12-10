import { readdirSync, readFileSync } from "node:fs"

import { axe, expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"
import { RTL, PAGES } from "./pages.ts"

const EN = new URL("../app/locales/en/", import.meta.url)
const flatKeys = (node: unknown, prefix: string): string[] =>
  node && typeof node === "object"
    ? Object.entries(node).flatMap(([k, v]) => flatKeys(v, `${prefix}.${k}`))
    : [prefix]

// two segments or more, so single words like "title" don't count
const KEYS = readdirSync(EN).flatMap((file) =>
  Object.entries(JSON.parse(readFileSync(new URL(file, EN), "utf8")) as object)
    .flatMap(([k, v]) => flatKeys(v, k))
    .filter((key) => key.includes("."))
)

// axe runs before the language menu opens
test.use({ axeAtEnd: false })

for (const { path, lang, alternates } of PAGES) {
  // other locales only add translated copy, so chromium covers them
  const tags = lang === "en" ? {} : { tag: "@chromium-only" }

  test(`${path}: renders cleanly`, tags, async ({ page, request }) => {
    const raw = await request.get(path)
    expect(raw.status()).toBe(200)
    expect(await raw.text()).toMatch(/<h1[\s>]/)

    // the real API rejects localhost origins, so answer its calls with an empty envelope
    await page.route(
      (target) => target.hostname !== "localhost",
      (route) =>
        route.fulfill({
          contentType: "application/json",
          headers: { "access-control-allow-origin": "*" },
          body: JSON.stringify({ success: true, data: [] }),
        })
    )
    await mockApi(page)

    const errors: string[] = []
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("requestfailed", (req) => errors.push(`failed: ${req.url()}`))
    page.on("response", (res) => {
      if (res.status() >= 400) errors.push(`${res.status()}: ${res.url()}`)
    })

    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (event) => {
        console.error(`CSP: ${event.violatedDirective} ${event.blockedURI}`)
      })
    })
    await page.goto(path)
    await page.waitForLoadState("networkidle")
    const html = page.locator("html")
    await expect(html).toHaveAttribute("lang", lang)
    await expect(html).toHaveAttribute("dir", RTL.has(lang) ? "rtl" : "ltr")
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)
    const text = await page.locator("body").innerText()
    expect(KEYS.filter((key) => text.includes(key))).toEqual([])
    await axe(page)

    const trigger = page
      .getByRole("contentinfo")
      .locator("button:has(> span[lang])")
    // a click before hydration does nothing, and long posts hydrate late on a busy machine
    await expect(async () => {
      if (!(await page.getByRole("dialog").isVisible())) await trigger.click()
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(page.getByRole("dialog").getByRole("link")).toHaveCount(
      alternates.size
    )
    for (const [locale, href] of alternates) {
      await expect(
        page.getByRole("dialog").locator(`a[hreflang="${locale}"]`)
      ).toHaveAttribute("href", href)
    }
    expect(errors).toEqual([])
  })
}

test("client-side navigation loads the next page's copy", async ({ page }) => {
  await page.goto("/en/about")
  const aboutTitle = await page.title()
  await page.getByRole("banner").getByRole("link").first().click()
  await expect(page).toHaveURL(/\/en$/)
  await expect(page).not.toHaveTitle(aboutTitle)
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)
})
