import { expect, test } from "./fixtures"

const CANDIDATE = {
  id: 7,
  name: "Asha Rao",
  email: "asha@example.com",
  phone_number: "+91 90000 00000",
  is_verified: true,
  is_profile_complete: true,
  profile_completion_score: 90,
  location: "Pune",
  preferred_industry: "Finance",
  gender: "Female",
  created_at: "2026-11-02T10:00:00Z",
}

test("exporting candidates asks first and says how many rows hold contact details", async ({
  page,
  api,
  signIn,
}) => {
  await api({
    "GET /user/v1/admin/candidates/": {
      success: true,
      data: {
        count: 1,
        total_pages: 1,
        current_page: 1,
        results: [CANDIDATE],
      },
    },
    "GET /user/v1/admin/candidate/dashboard/cards/": {
      success: true,
      data: {
        total_candidates: 1,
        today_registrations: 0,
        completed_profiles: 1,
        in_completed_profiles: 0,
        verified_candidates: 1,
      },
    },
  })
  await signIn()
  await page.goto("/dashboard/candidates")
  await expect(page.getByText("asha@example.com")).toBeVisible()

  await page.getByRole("button", { name: "Export" }).click()
  const confirm = page.getByRole("alertdialog", {
    name: "Export personal data?",
  })
  await expect(confirm).toContainText("1 row with")
  await confirm.getByRole("button", { name: "Cancel" }).click()
  await expect(confirm).toBeHidden()

  await page.getByRole("button", { name: "Export" }).click()
  const download = page.waitForEvent("download")
  await confirm.getByRole("button", { name: "Export" }).click()
  expect((await download).suggestedFilename()).toMatch(
    /^candidates-\d{4}-\d{2}-\d{2}\.csv$/
  )
  await expect(confirm).toBeHidden()
})
