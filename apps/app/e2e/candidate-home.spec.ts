import { axe, expect, reply, test } from "./fixtures"

test("a candidate's home shows their next step, applications and new jobs", async ({
  page,
  signInAs,
}) => {
  await signInAs("candidate")
  await page.goto("/candidate")
  await expect(page).toHaveURL("/candidate/home")

  await expect(
    page
      .getByRole("region", { name: "Your next step" })
      .getByRole("link", { name: "Find jobs" })
  ).toHaveAttribute("href", "/candidate/jobs")
  await expect(
    page
      .getByRole("region", { name: "Jobs you've applied for" })
      .getByRole("link", { name: "UI Engineer" })
  ).toBeVisible()
  await expect(
    page
      .getByRole("region", { name: "New jobs" })
      .getByRole("link", { name: "Frontend Developer" })
  ).toBeVisible()
  await expect(
    page.getByRole("link", { name: /Open scorecard/ })
  ).toHaveAttribute("href", "/candidate/scorecards/9")
  await axe(page)
})

test("a candidate without an interview is sent to take one first", async ({
  page,
  api,
  signInAs,
}) => {
  await api({
    "GET /user/v1/candidate_scorecard/": (route) =>
      reply(route, { success: true, data: [] }),
  })
  await signInAs("candidate")
  await page.goto("/candidate/home")

  await expect(
    page
      .getByRole("region", { name: "Your next step" })
      .getByRole("link", { name: "How to take the interview" })
  ).toHaveAttribute("href", "/candidate/interview-guide")
  await expect(page.getByRole("link", { name: /Open scorecard/ })).toBeHidden()
})

test("scorecards that fail to load say so, and the rest of home still works", async ({
  page,
  api,
  signInAs,
}) => {
  await api({
    "GET /user/v1/candidate_scorecard/": (route) =>
      reply(route, { success: false }, 500),
  })
  await signInAs("candidate")
  await page.goto("/candidate/home")

  await expect(page.getByRole("alert")).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole("region", { name: "New jobs" })).toBeVisible()
})
