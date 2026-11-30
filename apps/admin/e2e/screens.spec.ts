import { axe, expect, test, watch } from "./fixtures"
import { MOCKS, ROUTES } from "./mocks"

// set SCREENS_DIR to also save full-page screenshots for a before/after comparison
const SCREENS_DIR = process.env.SCREENS_DIR
const WIDTHS = [768, 1280, 1536]
const THEMES = ["light", "dark"] as const

test.use({ axeAtEnd: false, viewport: { width: 768, height: 1024 } })

for (const route of ROUTES) {
  test(`${route} fits 768px and is clean under axe in both themes`, async ({
    page,
    api,
    signIn,
  }) => {
    const problems = watch(page)
    await api(MOCKS)
    await signIn()
    await page.goto(route)
    await expect.soft(page.getByRole("heading", { level: 1 })).toBeVisible()

    if (SCREENS_DIR) {
      const name = route.replace(/^\/dashboard\/?/, "").replace(/\//g, "-")
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 })
        for (const theme of THEMES) {
          await page.emulateMedia({ colorScheme: theme })
          await page.waitForLoadState("networkidle")
          await page.screenshot({
            path: `${SCREENS_DIR}/${name || "dashboard"}-${width}-${theme}.png`,
            fullPage: true,
            animations: "disabled",
          })
        }
      }
      await page.setViewportSize({ width: 768, height: 1024 })
    }

    for (const theme of THEMES) {
      await page.emulateMedia({ colorScheme: theme })
      await axe(page)
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
      expect.soft(overflow, "sideways page scroll").toBeLessThanOrEqual(0)
    }

    expect(problems).toEqual([])
  })
}

test("narrower than 768px shows a notice instead of the panel", async ({
  page,
  api,
  signIn,
}) => {
  await api(MOCKS)
  await signIn()
  await page.setViewportSize({ width: 767, height: 900 })
  await page.goto("/dashboard/credits")
  await expect(
    page.getByRole("heading", { name: "Admin needs a larger screen" })
  ).toBeVisible()
  await expect(page.getByRole("navigation")).toBeHidden()
  await axe(page)

  await page.setViewportSize({ width: 768, height: 900 })
  await expect(
    page.getByRole("heading", { level: 1, name: "Credits" })
  ).toBeVisible()
})
