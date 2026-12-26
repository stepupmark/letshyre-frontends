import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"
import snapshot from "../app/lib/price-snapshot.json" with { type: "json" }

const planPrice = (slug: string) =>
  Number(
    snapshot.plans.data.results.find((plan) => plan.slug === slug)?.base_price
  )
const rupees = (amount: number) =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)

const card = (page: Page, name: string) =>
  page.locator("[data-slot=card]", {
    has: page.getByRole("heading", { level: 3, name, exact: true }),
  })

test("shows live prices and hands off to the right place", async ({ page }) => {
  await mockApi(page)
  await page.goto("/en/pricing")

  await expect(card(page, "Pro")).toContainText("₹2,450")
  await expect(card(page, "Business")).toContainText("₹4,900")
  await expect(
    card(page, "Pro").getByRole("link", { name: "Buy Pro" })
  ).toHaveAttribute("href", /\/employer\/billing\?checkout=pro&lang=en$/)
  await expect(
    card(page, "Free").getByRole("link", { name: "Start free" })
  ).toHaveAttribute("href", /\/employer\/register\?lang=en$/)
  await expect(
    card(page, "Custom").getByRole("link", { name: "Talk to sales" })
  ).toHaveAttribute("href", "/en/contact?topic=sales")
  await expect(
    page.getByRole("link", { name: "Buy 100 credits for ₹4,900" })
  ).toHaveAttribute("href", /checkout=100-credits&lang=en$/)
})

test("shows the build's prices until the live ones load", async ({ page }) => {
  await mockApi(page, { prices: "hang" })
  await page.goto("/en/pricing")
  await expect(card(page, "Pro")).toContainText(rupees(planPrice("pro")))
  await expect(card(page, "Business")).toContainText(
    rupees(planPrice("business"))
  )
  await expect(
    page.getByRole("status").filter({ hasText: "Loading current prices" })
  ).toHaveCount(0)
  await expect(
    page
      .getByRole("region", { name: "Need more credits?" })
      .locator("[data-slot=card]")
  ).toHaveCount(4)
})

test("a failed top-up refresh cannot mix snapshot and live prices", async ({
  page,
}) => {
  await mockApi(page)
  const endpoint = "**/payment/v1/public/calculate-token-cost/**"
  await page.route(
    endpoint,
    (route) =>
      route.fulfill({
        status: 400,
        headers: { "access-control-allow-origin": "*" },
      }),
    { times: 1 }
  )
  await page.goto("/en/pricing")
  await expect(page.getByRole("alert")).toContainText(
    "We couldn't load today's prices"
  )
  await expect(card(page, "Pro")).toContainText("Price unavailable")
  await expect(page.locator('a[href*="checkout="]')).toHaveCount(0)
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(card(page, "Business")).toContainText("₹4,900")
  await expect(
    page.getByRole("link", { name: "Buy 100 credits for ₹4,900" })
  ).toBeVisible()
})

test("compares plans in a table with a caption and scoped headers", async ({
  page,
}) => {
  await mockApi(page)
  await page.goto("/en/pricing")
  const table = page.getByRole("table", { name: "What each plan includes" })
  await expect(table.locator("caption")).toHaveCount(1)
  await expect(table.locator("th[scope=col]")).toHaveCount(5)
  await expect(table.locator("th[scope=row]")).toHaveCount(6)
})

test("on small screens the picker swaps the compared plan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await mockApi(page)
  await page.goto("/en/pricing")
  const table = page.getByRole("table", { name: "What each plan includes" })
  await expect(
    table.getByRole("columnheader", { name: "Business" })
  ).toBeVisible()
  await expect(table.getByRole("columnheader", { name: "Pro" })).toBeHidden()

  const picker = page.getByRole("group", { name: "Plan to compare" })
  await picker.getByRole("button", { name: "Pro" }).click()
  await expect(picker.getByRole("button", { name: "Pro" })).toHaveAttribute(
    "aria-pressed",
    "true"
  )
  await expect(table.getByRole("columnheader", { name: "Pro" })).toBeVisible()
  await expect(
    table.getByRole("columnheader", { name: "Business" })
  ).toBeHidden()
})

test("ships prices and their offers in the HTML, before any JS", async ({
  request,
}) => {
  const html = await (await request.get("/en/pricing")).text()
  const blocks = [
    ...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs),
  ].map(
    (m) =>
      JSON.parse(m[1] ?? "{}") as {
        "@type": string
        offers?: { name: string; price: string }[]
      }
  )
  expect(blocks.map((block) => block["@type"])).toEqual(
    expect.arrayContaining(["FAQPage", "WebPage", "SoftwareApplication"])
  )
  const offers = blocks.find(
    (b) => b["@type"] === "SoftwareApplication"
  )?.offers
  for (const slug of ["pro", "business"]) {
    expect(html).toContain(rupees(planPrice(slug)))
    expect(offers?.map((offer) => offer.price)).toContain(
      String(planPrice(slug))
    )
  }
})
