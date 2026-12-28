import { expect, test } from "./fixtures.ts"

const URL = "/en/candidate-guide"

test.use({ hasTouch: true })

test("chapter list jumps to a chapter and marks it", async ({
  page,
  browserName,
}) => {
  if (browserName === "webkit")
    await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(URL)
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

  await page
    .locator("#pass-the-checks")
    .getByRole("link", { name: /^Next / })
    .click()
  await expect(page).toHaveURL(/#choose-your-role$/)
})

test("ships FAQ JSON-LD and is published in English only", async ({
  request,
}) => {
  const html = await (await request.get(URL)).text()
  expect(html).toContain('"@type":"FAQPage"')
  expect(html).not.toMatch(/hreflang="hi"/)
})

test("retires the interview guide only where it's replaced", async ({
  request,
}) => {
  const en = await request.get("/en/interview-guide", { maxRedirects: 0 })
  expect(en.status()).toBe(404)

  const hi = await request.get("/hi/interview-guide", { maxRedirects: 0 })
  expect(hi.status()).toBe(200)
  expect(await hi.text()).not.toMatch(/hreflang="(en|x-default)"/)
})
