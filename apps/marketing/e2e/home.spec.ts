import { expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test("hero has one h1, both sign-up paths and stays light on a dark system", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/en")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Hire on evidence,\s*not on hope\./
  )
  const hero = page.getByRole("region", { name: /Hire on evidence/ })
  await expect(hero.getByRole("link", { name: "I'm hiring" })).toHaveAttribute(
    "href",
    /\/employer\/register\?lang=en$/
  )
  await expect(
    hero.getByRole("link", { name: "I'm looking for a role" })
  ).toHaveAttribute("href", /\/candidate\/register\?lang=en$/)
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/)
})

test("hero shortlist switches the visible profile and match evidence", async ({
  page,
}) => {
  await page.goto("/en", { waitUntil: "networkidle" })
  const shortlist = page.getByRole("figure", { name: "Sample shortlist" })
  await expect(shortlist.getByRole("button", { pressed: true })).toHaveText(
    /Vyshnavi.*86%/
  )

  await shortlist.getByRole("button", { name: /Arjun/ }).press("Space")
  await expect(shortlist.getByRole("button", { pressed: true })).toHaveText(
    /Arjun.*74%/
  )
  await expect(shortlist.getByRole("heading", { level: 3 })).toHaveText(
    "Arjun Mehta"
  )
  await expect(shortlist.getByText(/five-year requirement/)).toBeVisible()
})

test("section links do not reuse another page's scroll position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/en/about", { waitUntil: "networkidle" })
  await page.locator('a[href="#company"]').click()
  await expect(page.locator("#company")).toBeInViewport()

  await page.goto("/en", { waitUntil: "networkidle" })
  await page.locator('a[href="#pricing"]').click()
  await expect(page.locator("#pricing")).toBeInViewport()
})

test("FAQ answers are prerendered and open on demand", async ({
  page,
  request,
}) => {
  const html = await (await request.get("/en")).text()
  expect(html).toContain("Up to three, for three different roles")

  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/en")
  const question = page
    .locator("summary")
    .filter({ hasText: "How many interviews can a candidate take?" })
  const answer = page.getByText("Up to three, for three different roles")
  await expect(answer).toBeHidden()
  await question.evaluate((el) => {
    window.scrollBy(0, el.getBoundingClientRect().top - 620)
  })
  await question.locator("svg").click()
  await expect(answer).toBeInViewport({ ratio: 1 })
})

test("ships SoftwareApplication, FAQPage and WebPage JSON-LD", async ({
  request,
}) => {
  const html = await (await request.get("/en")).text()
  const types = [
    ...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs),
  ].map((m) => (JSON.parse(m[1] ?? "{}") as { "@type": string })["@type"])
  expect(types).toEqual(
    expect.arrayContaining(["SoftwareApplication", "FAQPage", "WebPage"])
  )
})

test("the journey track runs rightwards in RTL and ends on the last step", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "pinned scenes need a desktop viewport"
  )
  await page.goto("/ar")
  await page.waitForLoadState("networkidle")
  const journey = page.getByRole("region", {
    name: "من إعلان الوظيفة إلى أول اتصال.",
  })
  const last = journey.locator("ol[style] > li").last()
  // moves on each try so a scroll event fires once the scene has hydrated
  await expect
    .poll(
      async () => {
        await journey.evaluate(async (section: HTMLElement) => {
          const top = section.getBoundingClientRect().top + window.scrollY
          const end = top + section.offsetHeight - window.innerHeight
          window.scrollTo(0, end - 40)
          await new Promise(requestAnimationFrame)
          window.scrollTo(0, end)
          await new Promise(requestAnimationFrame)
        })
        return last.evaluate((li) => {
          const { left, right } = li.getBoundingClientRect()
          return left >= 0 && right <= window.innerWidth
        })
      },
      { timeout: 15_000 }
    )
    .toBe(true)
})

test("walkthrough navigation survives a failed card download @chromium-only", async ({
  page,
}) => {
  const failed = page.waitForEvent("requestfailed", (request) =>
    request.url().includes("/journey-cards-")
  )
  await page.route("**/journey-cards-*.js", (route) => route.abort())
  await page.goto("/en")
  const step = page.getByRole("button", { name: /Go to step 3/ })
  await step.scrollIntoViewIfNeeded()
  await failed
  await step.click()
  await expect(step).toHaveAttribute("aria-current", "step")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})

test("plays through every scene without errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })
  page.on("pageerror", (error) => errors.push(String(error)))
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(`${res.status()}: ${res.url()}`)
  })

  await page.goto("/en")
  const height = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < height; y += 600) {
    await page.mouse.wheel(0, 600)
  }
  await page.waitForLoadState("networkidle")
  const photos = page.locator("picture img").filter({ visible: true })
  for (const photo of await photos.all()) {
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  }

  if (test.info().project.name === "chromium") {
    await page.setViewportSize({ width: 1024, height: 680 })
    const step = page.getByRole("button", { name: /Go to step 3/ })
    await step.click()
    await expect(step).toHaveAttribute("aria-current", "step")
    await expect(
      page
        .getByRole("region", { name: /From job post/ })
        .getByText("Unlock to view complete details")
    ).toBeInViewport({ ratio: 1 })
  }

  await page.keyboard.press("Home")
  await page.getByRole("link", { name: "Skip the walkthrough" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#pricing")).toBeFocused()
  expect(errors).toEqual([])
})

test.describe("without JavaScript on a phone", () => {
  // axe needs scripts, and smoke.spec.ts already covers this page
  test.use({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
    axeAtEnd: false,
  })

  test("the prerender is stacked and nothing waits on motion", async ({
    page,
  }) => {
    await page.goto("/en")
    const proof = page.getByRole("region", { name: /A resume tells you/ })
    await expect(proof.getByRole("listitem")).toHaveCount(3)
    const photo = await proof.locator("picture").first().boundingBox()
    expect(photo?.width).toBeGreaterThan(300)

    // motion writes its starting opacity inline; before hydration none may hide content
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main [style*='opacity']")]
        .filter(
          (el) =>
            el.checkVisibility() && Number(getComputedStyle(el).opacity) < 1
        )
        .map((el) => el.textContent.slice(0, 40))
    )
    expect(hidden).toEqual([])
  })
})
