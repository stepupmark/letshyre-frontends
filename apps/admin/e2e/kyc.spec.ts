import type { Route } from "@playwright/test"

import { expect, reply, test } from "./fixtures"
import { KYC, MOCKS } from "./mocks"

const DETAIL = "/user/v1/admin_kyc_management_detail/11/"

// the detail refetches after a decision, so it answers with whatever was last saved
function kycServer() {
  let record: Record<string, unknown> = { ...KYC }
  const sent: unknown[] = []
  return {
    sent,
    handlers: {
      ...MOCKS,
      [`GET ${DETAIL}`]: (route: Route) =>
        reply(route, { success: true, data: record }),
      "GET /user/v1/admin_kyc_management_detail/12/": {
        success: true,
        data: { ...KYC, id: 12, company_name: "Saffron Health" },
      },
      [`PATCH ${DETAIL}`]: async (route: Route) => {
        const body = route.request().postDataJSON() as Record<string, unknown>
        sent.push(body)
        record = { ...record, ...body }
        await reply(route, { success: true })
      },
    },
  }
}

test("approving KYC asks first, sends Verified and leaves nothing to decide", async ({
  page,
  api,
  signIn,
}) => {
  const server = kycServer()
  await api(server.handlers)
  await signIn()
  await page.goto("/dashboard/kyc/11")
  await expect(
    page.getByRole("heading", { level: 1, name: "Northwind Logistics" })
  ).toBeVisible()
  await page.getByRole("button", { name: "Show PAN" }).click()

  await page.getByRole("button", { name: "Approve" }).click()
  const confirm = page.getByRole("alertdialog", {
    name: "Approve Northwind Logistics?",
  })
  await confirm.getByRole("button", { name: "Cancel" }).click()
  await expect(confirm).toBeHidden()
  expect(server.sent).toEqual([])

  await page.getByRole("button", { name: "Approve" }).click()
  await confirm.getByRole("button", { name: "Approve" }).click()
  await expect(confirm).toBeHidden()
  await expect(page.getByText("KYC approved")).toBeVisible()
  expect(server.sent).toEqual([
    { kyc_status: "Verified", verification_remarks: " " },
  ])
  await expect(page.getByRole("button", { name: "Approve" })).toBeHidden()
  await expect(page.getByRole("button", { name: "Reject" })).toBeHidden()

  // nothing revealed for one company may carry over to the next
  await page.getByRole("button", { name: "Next pending request" }).click()
  await expect(page).toHaveURL("/dashboard/kyc/12")
  await expect(page.getByRole("button", { name: "Show PAN" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Hide PAN" })).toHaveCount(0)
})

test("rejecting KYC at 768px needs remarks and shows them on the request", async ({
  page,
  api,
  signIn,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  const server = kycServer()
  await api(server.handlers)
  await signIn()
  await page.goto("/dashboard/kyc/11")

  await page.getByRole("button", { name: "View" }).first().click()
  const viewer = page.getByRole("dialog", { name: "Documents" })
  await expect(
    viewer.getByRole("img", { name: "Certificate of incorporation" })
  ).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(viewer).toBeHidden()

  await page.getByRole("button", { name: "Reject" }).click()
  const dialog = page.getByRole("dialog", {
    name: "Reject Northwind Logistics?",
  })
  await dialog.getByRole("button", { name: "Reject" }).click()
  await expect(dialog.getByText("At least 10 characters")).toBeVisible()
  expect(server.sent).toEqual([])

  const remarks =
    "The GST certificate is unreadable, please upload a clearer scan."
  await dialog.getByLabel("Remarks").fill(remarks)
  await dialog.getByRole("button", { name: "Reject" }).click()
  await expect(dialog).toBeHidden()
  expect(server.sent).toEqual([
    { kyc_status: "Rejected", verification_remarks: remarks },
  ])
  await expect(
    page.getByRole("alert").filter({ hasText: remarks })
  ).toBeVisible()
  await expect(page.getByRole("button", { name: "Reject" })).toBeHidden()
})
