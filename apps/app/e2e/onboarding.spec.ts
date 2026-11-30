import type { Page } from "@playwright/test"

import { axe, expect, reply, test } from "./fixtures"

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
)
const pdf = (name: string) => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.from("%PDF-1.4 test"),
})

const storedFiles = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const open = indexedDB.open("letshyre-drafts")
        open.onsuccess = () => {
          const count = open.result
            .transaction("employer-onboarding-files")
            .objectStore("employer-onboarding-files")
            .count()
          count.onsuccess = () => {
            resolve(count.result)
            open.result.close()
          }
        }
      })
  )

test("a new employer completes company details and KYC, reviews them, then reaches the dashboard", async ({
  page,
  api,
  signInAs,
}) => {
  let sent = ""
  await api({
    "PATCH /user/v1/employer_kyc/": async (route) => {
      sent = route.request().postData() ?? ""
      await reply(route, { success: true })
    },
  })
  await signInAs("employerNew")
  await page.goto("/employer/dashboard")
  await expect(page).toHaveURL("/employer/onboarding")
  await expect(page.getByLabel("Official email")).toHaveValue("new@test.in")

  // a link past unfinished steps lands on the first one
  await page.goto("/employer/onboarding?step=overview")
  await expect(
    page.getByRole("heading", { name: "Company details" })
  ).toBeVisible()

  await page.getByLabel("Company name").fill("Acme Labs")
  await page.getByLabel("Website").fill("acme.in")
  await page.getByLabel("Website").blur()
  await expect(page.getByLabel("Website")).toHaveValue("https://acme.in")
  await page.getByLabel("Industry").click()
  await page.getByRole("option", { name: "Information technology" }).click()
  await page
    .getByLabel("Company LinkedIn page")
    .fill("https://in.linkedin.com/company/acme")
  const description = page.getByLabel("What does your company do?")
  await description.fill("We build hiring software for small teams.")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Write at least 500 characters")).toBeVisible()
  await expect(page.getByText("Add your company logo")).toBeVisible()
  await description.fill(
    "We build hiring software for small teams. Our product helps founders and hiring managers " +
      "post roles, interview candidates and compare them on one scorecard, so they can hire " +
      "with confidence and without a recruiting team. Most of our customers are companies of " +
      "ten to two hundred people in India who hire a few roles each quarter and cannot justify " +
      "an in-house recruiter. We started in Hyderabad in 2024 and now work with teams in " +
      "software, retail, logistics and healthcare. Our own team of thirty people builds the " +
      "product, runs customer support and helps employers write clear job posts that reach the " +
      "right candidates quickly."
  )
  await page.locator('input[type="file"]').setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: PNG,
  })
  await axe(page)
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByRole("heading", { name: "KYC" })).toBeAttached()
  await page
    .getByLabel("Company registration number")
    .fill("U72900TG2024PTC123456")
  await page.getByLabel("PAN", { exact: true }).fill("abcde1234f")
  await expect(page.getByLabel("PAN", { exact: true })).toHaveValue(
    "ABCDE1234F"
  )
  await page.getByLabel("GSTIN", { exact: true }).fill("36ABCDE1234F1Z")
  await page.getByLabel("Street address").fill("1 Hitech City")
  await page.getByLabel("City").fill("Hyderabad")
  await page.getByLabel("State").fill("Telangana")
  await page.getByLabel("PIN code").fill("500081")
  const files = page.locator('input[type="file"]')
  await files.nth(0).setInputFiles(pdf("certificate.pdf"))
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Enter a valid GSTIN")).toBeVisible()
  await expect(page.getByText("Add this document")).toBeVisible()
  await axe(page)
  await page.getByLabel("GSTIN", { exact: true }).fill("36ABCDE1234F1Z5")
  await files.nth(0).setInputFiles(pdf("gst.pdf"))

  // a refresh keeps the place, the typed details and the picked files
  await expect.poll(() => storedFiles(page)).toBe(3)
  await page.waitForTimeout(800)
  await page.reload()
  await expect(page).toHaveURL("/employer/onboarding?step=kyc")
  await expect(page.getByLabel("GSTIN", { exact: true })).toHaveValue(
    "36ABCDE1234F1Z5"
  )
  await expect(page.getByText("gst.pdf")).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()

  const sections = {
    "Company details": [
      "logo.png",
      "Acme Labs",
      "Information technology",
      "https://in.linkedin.com/company/acme",
    ],
    KYC: [
      "ABCDE1234F",
      "1 Hitech City, Hyderabad, Telangana 500081",
      "certificate.pdf",
      "gst.pdf",
    ],
  }
  for (const [name, values] of Object.entries(sections)) {
    const section = page.getByRole("region", { name })
    for (const value of values)
      await expect(section.getByText(value, { exact: true })).toBeVisible()
  }
  await axe(page)

  await page.getByRole("button", { name: "Edit KYC" }).click()
  await expect(page.getByLabel("PAN", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()
  await page.getByRole("button", { name: "Submit for verification" }).click()

  await expect(
    page.getByRole("heading", { name: "Thanks, your details are in" })
  ).toBeVisible()
  for (const part of [
    'name="company_name"',
    "Acme Labs",
    'name="pan_number"',
    "ABCDE1234F",
    "1 Hitech City, Hyderabad, Telangana 500081",
    'filename="logo.png"',
    'filename="gst.pdf"',
  ])
    expect(sent).toContain(part)

  await page.getByRole("link", { name: "Go to the dashboard" }).click()
  await expect(page).toHaveURL("/employer/dashboard")
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
})
