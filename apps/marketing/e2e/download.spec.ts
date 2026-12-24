import type { Page } from "@playwright/test"

import { axe, expect, test } from "./fixtures.ts"

const envelope = (data: unknown) => ({
  status: 200,
  contentType: "application/json",
  headers: { "access-control-allow-origin": "*" },
  body: JSON.stringify({ success: true, data }),
})

const installer = /\/commonapp\/v1\/desktop_app\/windows\/download\/$/

const mockRelease = (page: Page, ok = true) =>
  page.route("**/commonapp/v1/desktop_app/windows/latest/", (route) =>
    ok
      ? route.fulfill(
          envelope([
            {
              platform: "windows",
              available: true,
              version: "1.4.9",
              original_filename: "LetsHyre-Setup-1.4.9.exe",
              file_size_bytes: 114943211,
            },
          ])
        )
      : route.fulfill({
          status: 503,
          headers: { "access-control-allow-origin": "*" },
        })
  )

const visitFrom = (page: Page, platform: string, mobile = false) =>
  page.addInitScript(
    (hints) => {
      Object.defineProperty(navigator, "userAgentData", { get: () => hints })
    },
    { platform, mobile }
  )

test("offers the installer with its version and size on Windows", async ({
  page,
}) => {
  await visitFrom(page, "Windows")
  await mockRelease(page)
  await page.goto("/en/download")

  await expect(
    page.getByRole("link", { name: "Download for Windows" })
  ).toHaveAttribute("href", installer)
  await expect(page.getByText(/^Version 1\.4\.9/)).toHaveText(
    "Version 1.4.9 · 110 MB"
  )
  await expect(page.getByText("LetsHyre-Setup-1.4.9.exe")).toBeVisible()
  await axe(page)
})

test("keeps the installer when the release lookup fails", async ({ page }) => {
  await visitFrom(page, "Windows")
  await mockRelease(page, false)
  const failed = page.waitForResponse("**/windows/latest/")
  await page.goto("/en/download")
  await failed

  await expect(
    page.getByRole("link", { name: "Download for Windows" })
  ).toHaveAttribute("href", installer)
})

for (const [name, platform, mobile] of [
  ["a Mac", "macOS", false],
  ["a phone", "Android", true],
] as const) {
  test(`sends ${name} to a Windows computer`, async ({ page }) => {
    await visitFrom(page, platform, mobile)
    await mockRelease(page)
    await page.goto("/en/download")

    await expect(page.getByText(/runs on a Windows computer/)).toBeVisible()
    await expect(
      page.getByRole("link", { name: "Download for Windows" })
    ).toHaveCount(0)
  })
}

test("links to candidate registration", async ({ page }) => {
  await mockRelease(page)
  await page.goto("/en/download")
  await expect(
    page.getByRole("main").getByRole("link", { name: "Create an account" })
  ).toHaveAttribute("href", /\/candidate\/register\?lang=en$/)
})

test("has the installer link in the prerendered HTML", async ({ request }) => {
  const html = await (await request.get("/en/download")).text()
  expect(html).toMatch(/<a [^>]*href="[^"]*\/desktop_app\/windows\/download\/"/)
})

test("ships SoftwareApplication and FAQ JSON-LD", async ({ request }) => {
  const html = await (await request.get("/en/download")).text()
  expect(html).toContain('"@type":"SoftwareApplication"')
  expect(html).toContain('"operatingSystem":"Windows"')
  expect(html).toContain('"@type":"FAQPage"')
})
