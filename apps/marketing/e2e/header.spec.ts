import { axe, expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test.describe("desktop header", () => {
  test.skip(({ isMobile }) => isMobile, "desktop layout")
  // WebKit skips links on Tab unless the OS setting is on
  test.skip(({ browserName }) => browserName === "webkit", "tab to links")

  test.use({ viewport: { width: 1280, height: 800 } })

  test("tab order runs skip link, logo, nav, guides, language, get started", async ({
    page,
  }) => {
    await page.goto("/en/pricing")
    const banner = page.getByRole("banner")
    const nav = banner.getByRole("navigation", { name: "Primary navigation" })
    const order = [
      page.getByRole("link", { name: "Skip to main content" }),
      banner.getByRole("link", { name: "LetsHyre home" }),
      nav.getByRole("link", { name: "Pricing" }),
      nav.getByRole("link", { name: "Download the app" }),
      nav.getByRole("link", { name: "Blog" }),
      nav.getByRole("link", { name: "About" }),
      nav.getByRole("link", { name: "Contact" }),
      nav.getByRole("button", { name: "Guides" }),
      banner.getByRole("button", { name: /language/i }),
      banner.getByRole("link", { name: "Get Started" }),
    ]
    for (const target of order) {
      await page.keyboard.press("Tab")
      await expect(target).toBeFocused()
    }
    await expect(nav.getByRole("link", { name: "Pricing" })).toHaveAttribute(
      "aria-current",
      "page"
    )
  })

  test("the language menu scrolls on its own and closes when the page scrolls", async ({
    page,
  }) => {
    await page.goto("/en")
    const trigger = page
      .getByRole("banner")
      .getByRole("button", { name: /language/i })
    await trigger.click()
    const languages = page.getByRole("dialog")
    const list = languages.getByRole("list")
    await expect(languages).toBeVisible()

    await list.hover()
    await page.mouse.wheel(0, 200)
    await expect
      .poll(() => list.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0)
    await expect(languages).toBeVisible()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)

    await page.mouse.move(640, 600)
    await page.mouse.wheel(0, 400)
    await expect(languages).toBeHidden()

    // focusing or typing in the search used to scroll the page, which closed the menu
    await page.evaluate(() => {
      window.scrollTo({ top: 1500, behavior: "instant" })
    })
    // trigger.click() would scroll the page itself before clicking
    const box = await trigger.evaluate((el) => el.getBoundingClientRect())
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(languages.getByRole("searchbox")).toBeFocused()
    await page.keyboard.type("hin")
    await expect(languages.getByRole("link")).toHaveCount(1)
    await page.waitForTimeout(300)
    await expect(languages).toBeVisible()
    expect(await page.evaluate(() => window.scrollY)).toBe(1500)
  })

  test("guides menu works from the keyboard", async ({ page }) => {
    await page.goto("/en/pricing")
    const trigger = page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("button", { name: "Guides" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const guide = page.getByRole("link", { name: /^Candidate Guide / })
    await expect(guide).toBeVisible()
    await axe(page)

    await page.keyboard.press("Escape")
    await expect(guide).toBeHidden()
    await expect(trigger).toBeFocused()

    await trigger.click()
    await guide.click()
    await expect(page).toHaveURL(/\/en\/candidate-guide$/)
    await expect(trigger).toHaveAttribute("data-current")
  })

  test("collapses into the menu when the links stop fitting", async ({
    page,
  }) => {
    await page.goto("/en")
    const banner = page.getByRole("banner")
    const menu = banner.getByRole("button", { name: "Toggle navigation" })
    await expect(menu).toBeHidden()
    await expect(
      banner.getByRole("navigation", { name: "Primary navigation" })
    ).toBeVisible()

    await banner
      .getByRole("link", { name: "Contact" })
      .evaluate((link) => (link.textContent = "Contact ".repeat(20)))

    await expect(menu).toBeVisible()
    await expect(
      banner.getByRole("navigation", { name: "Primary navigation" })
    ).toBeHidden()
    const box = await banner.boundingBox()
    expect(box?.width).toBeLessThanOrEqual(1280)
  })

  test("adds a border once the page scrolls", async ({ page }) => {
    await page.goto("/en")
    const banner = page.getByRole("banner")
    await expect(banner).not.toHaveAttribute("data-scrolled")
    await page.mouse.wheel(0, 600)
    await expect(banner).toHaveAttribute("data-scrolled", "true")
  })
})

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 390, height: 800 } })
  test.skip(({ browserName }) => browserName === "webkit", "tab to links")

  test("traps focus in the sheet and returns it to the trigger", async ({
    page,
  }) => {
    await page.goto("/en")
    const trigger = page
      .getByRole("banner")
      .getByRole("button", { name: "Toggle navigation" })
    await expect(
      page.getByRole("navigation", { name: "Primary navigation" })
    ).toBeHidden()

    await trigger.focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Site navigation" })
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByRole("navigation", { name: "Mobile navigation" })
    ).toBeVisible()

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab")
      const inside = await dialog.evaluate((node) =>
        node.contains(document.activeElement)
      )
      expect(inside).toBe(true)
    }

    await axe(page)

    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test("navigates and closes when a link is picked", async ({ page }) => {
    await page.goto("/en")
    await page
      .getByRole("banner")
      .getByRole("button", { name: "Toggle navigation" })
      .click()
    const dialog = page.getByRole("dialog", { name: "Site navigation" })
    await dialog.getByRole("link", { name: "Download the app" }).click()
    await expect(page).toHaveURL(/\/en\/download$/)
    await expect(dialog).toBeHidden()
  })
})

test("footer has its landmark, link columns and labelled social links", async ({
  page,
}) => {
  await page.goto("/en")
  const footer = page.getByRole("contentinfo")
  for (const name of ["Product", "Candidates", "Company", "Legal"]) {
    await expect(footer.getByRole("list", { name })).toBeVisible()
  }
  await expect(
    footer.getByRole("link", { name: "LetsHyre on LinkedIn" })
  ).toHaveAttribute("href", /linkedin\.com/)
  await expect(
    footer.getByRole("link", { name: "Privacy policy", exact: true })
  ).toHaveAttribute("href", "/en/privacy-policy")
})

test.describe(() => {
  // the footer is taller than the window, so the sticky header always covers some of its links,
  // which WebKit's axe counts as tiny targets; the form is what this test is about
  test.use({ axeAtEnd: false })

  test("a failed newsletter download leaves the page usable", async ({
    page,
  }) => {
    await page.route("**/subscribe-form-*.js", (route) => route.abort())
    await page.goto("/en/about")
    const footer = page.getByRole("contentinfo")
    await page.keyboard.press("End")
    await expect(footer.getByRole("alert")).toContainText(
      "This part didn't load"
    )
    await expect(
      page
        .locator("main header")
        .getByRole("link", { name: "Start hiring", exact: true })
    ).toBeVisible()

    await page.unroute("**/subscribe-form-*.js")
    await Promise.all([
      page.waitForEvent("load"),
      footer.getByRole("button", { name: "Try again" }).click(),
    ])
    await page.keyboard.press("End")
    await expect(
      footer.getByRole("button", { name: "Subscribe" })
    ).toBeEnabled()
  })

  test("newsletter validates, then confirms inline", async ({ page }) => {
    await page.goto("/en")
    const footer = page.getByRole("contentinfo")
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight)
    })
    await footer.getByRole("button", { name: "Subscribe" }).click()
    await expect(footer.getByRole("alert")).toHaveText(
      "Enter your email address."
    )
    await axe(page, "footer form")

    await footer.getByLabel("Email address").fill("me@company.com")
    await footer.getByRole("button", { name: "Subscribe" }).click()
    await expect(footer.getByRole("status")).toHaveText(
      "Subscription saved successfully."
    )
  })
})
