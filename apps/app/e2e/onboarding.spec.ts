import type { Page } from "@playwright/test"

import { axe, expect, fixture, reply, test } from "./fixtures"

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
  // three steps, uploads and axe take most of the default 30 seconds on a busy machine
  test.slow()
  let sent = ""
  await api({
    // no proof of business until the form is sent
    "GET /user/v1/employer_profile/": (route) =>
      reply(
        route,
        sent
          ? fixture("user.v1.employer_profile.json")
          : { data: { kyc: null } }
      ),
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
  // opening the list and closing it isn't leaving the field
  await page.getByLabel("Industry").click()
  await page.keyboard.press("Escape")
  await expect(
    page.getByRole("status").filter({ hasText: "Choose an industry" })
  ).toBeHidden()
  await page.getByLabel("Industry").click()
  await page.getByRole("option", { name: "Information technology" }).click()
  await page
    .getByLabel("Company LinkedIn page")
    .fill("https://in.linkedin.com/company/acme")
  const description = page.getByLabel("What does your company do?")
  await description.fill("We build hiring software for small teams.")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Write at least 150 characters")).toBeVisible()
  await expect(page.getByText("Add your company logo")).toBeVisible()
  await description.fill(
    "We build hiring software for small teams. Founders and hiring managers use it to post " +
      "roles, interview candidates and compare them on one scorecard, without a recruiting " +
      "team. We started in Hyderabad in 2024."
  )
  await page.locator('input[type="file"]').setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: PNG,
  })
  // both errors clear as soon as they're fixed
  await expect(page.getByText("Write at least 150 characters")).toBeHidden()
  await expect(page.getByText("Add your company logo")).toBeHidden()
  await axe(page)
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByRole("heading", { name: "KYC" })).toBeAttached()
  await page.getByLabel("Street address").fill("1 Hitech City")
  await page.getByLabel("City").fill("Hyderabad")
  await page.getByLabel("State").fill("Telangana")
  await page.getByLabel("PIN code").fill("500081")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(
    page.getByRole("status").filter({ hasText: "Choose a document" })
  ).toBeVisible()

  const choose = async (option: string) => {
    await page.getByRole("combobox", { name: "Proof of business" }).click()
    await page.getByRole("option", { name: option }).click()
  }
  const udyam = page.getByLabel("Udyam registration number")

  await choose("Udyam registration number")
  await udyam.fill("udyam ts 02 000123")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(
    page.getByText("Enter a valid Udyam registration number")
  ).toBeVisible()
  await axe(page)

  // switching keeps each document's own value and drops the last one's error
  await choose("GST certificate")
  await expect(
    page.getByText("Enter a valid Udyam registration number")
  ).toBeHidden()
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Add your GST certificate")).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles(pdf("gst.pdf"))

  // a refresh keeps the place, the choice, the typed number and the picked files
  await expect.poll(() => storedFiles(page)).toBe(2)
  await page.waitForTimeout(800)
  await page.reload()
  await expect(page).toHaveURL("/employer/onboarding?step=kyc")
  await expect(
    page.getByRole("combobox", { name: "Proof of business" })
  ).toContainText("GST certificate")
  await expect(page.getByText("gst.pdf").first()).toBeVisible()

  await choose("Udyam registration number")
  await expect(udyam).toHaveValue("UDYAM TS 02 000123")
  await udyam.fill("udyam ts 02 0001234")
  await udyam.blur()
  await expect(udyam).toHaveValue("UDYAM-TS-02-0001234")
  await choose("GST certificate")
  await expect(page.getByText("gst.pdf").first()).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()

  const sections = {
    "Company details": [
      "logo.png",
      "Acme Labs",
      "Information technology",
      "https://in.linkedin.com/company/acme",
    ],
    KYC: [
      "GST certificate",
      "gst.pdf",
      "1 Hitech City, Hyderabad, Telangana 500081",
    ],
  }
  for (const [name, values] of Object.entries(sections)) {
    const section = page.getByRole("region", { name })
    for (const value of values)
      await expect(section.getByText(value, { exact: true })).toBeVisible()
  }
  await expect(
    page.getByRole("region", { name: "KYC" }).getByText("UDYAM-TS-02-0001234")
  ).toBeHidden()
  await axe(page)

  await page.getByRole("button", { name: "Edit KYC" }).click()
  await expect(
    page.getByRole("combobox", { name: "Proof of business" })
  ).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()
  await page.getByRole("button", { name: "Submit for verification" }).click()

  await expect(
    page.getByRole("heading", { name: "Thanks, your details are in" })
  ).toBeVisible()
  for (const part of [
    'name="company_name"',
    "Acme Labs",
    'name="business_proof_type"',
    "1 Hitech City, Hyderabad, Telangana 500081",
    'filename="logo.png"',
    'filename="gst.pdf"',
  ])
    expect(sent).toContain(part)
  // only the chosen document's proof is sent
  expect(sent).toMatch(/name="business_proof_type"\r\n\r\ngst_certificate\r\n/)
  expect(sent).not.toContain('name="kyc_document_type"')
  expect(sent).not.toContain('name="udyam_number"')
  expect(sent).not.toContain('name="registration_certificate"')

  await page.getByRole("link", { name: "Go to the dashboard" }).click()
  await expect(page).toHaveURL("/employer/dashboard")
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
})

test("an employer who has named a proof of business can't reopen onboarding", async ({
  page,
  signInAs,
}) => {
  await signInAs("employer")
  await page.goto("/employer/onboarding")
  await expect(page).toHaveURL("/employer/dashboard")
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
})
