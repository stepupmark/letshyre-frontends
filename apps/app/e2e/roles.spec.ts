import { expect, test, type USERS } from "./fixtures"

const HOME: Record<keyof typeof USERS, { visit: string; lands: string }> = {
  employer: { visit: "/employer/dashboard", lands: "/employer/dashboard" },
  employerNew: { visit: "/employer/dashboard", lands: "/employer/onboarding" },
  candidate: { visit: "/candidate/jobs", lands: "/candidate/jobs" },
}

for (const [who, { visit, lands }] of Object.entries(HOME)) {
  test(`${who} lands on their home`, async ({ page, api, signInAs }) => {
    test.skip(
      test.info().project.name !== "chromium",
      "routing is browser-independent"
    )
    // the employer layout sends anyone without a proof of business to onboarding
    if (who === "employerNew")
      await api({ "GET /user/v1/employer_profile/": { data: { kyc: null } } })
    await signInAs(who as keyof typeof USERS)
    await page.goto(visit)
    await expect(page).toHaveURL(lands)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  })
}
