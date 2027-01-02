import { testGuide } from "./localized-guides.ts"
import { expect, test } from "./fixtures.ts"

const GUIDE = "/en/candidate-guide"

test.use({ hasTouch: true })

test("chapter list jumps to a chapter and marks it", async ({
  page,
  browserName,
}) => {
  if (browserName === "webkit")
    await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(GUIDE)
  const toc = page.getByRole("navigation", { name: "In this guide" })
  const toggle = toc.locator("summary")
  const link = toc.getByRole("link", { name: "Pass the checks" })
  if (await toggle.isVisible()) {
    await toggle.tap()
    await link.tap()
  } else {
    await link.click()
  }
  await expect(page).toHaveURL(/#pass-the-checks$/)
  await expect(
    page.getByRole("heading", { level: 2, name: "Pass the checks" })
  ).toBeInViewport()
  if (await toggle.isVisible()) {
    await expect(toc.locator("details")).toHaveJSProperty("open", false)
    await expect(toggle).toHaveText("Pass the checks")
  } else {
    await expect(link).toHaveAttribute("aria-current", "location")
  }
})

testGuide("candidateGuide")
