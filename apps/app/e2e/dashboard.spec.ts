import { axe, expect, fixture, reply, test } from "./fixtures"

test("a settled employer sees what needs them, their numbers and credits", async ({
  page,
  signInAs,
}) => {
  await signInAs("employer")
  await page.goto("/employer/dashboard")

  await expect(page.getByText("You're all caught up.")).toBeVisible()
  await expect(page.getByText("Applications received")).toBeVisible()
  await expect(
    page.getByRole("progressbar", { name: "40% of your credits used" })
  ).toBeVisible()
  await expect(
    page.getByRole("link", { name: /3\s*Open jobs/ })
  ).toHaveAttribute("href", "/employer/jobs?status=open")
  await expect(
    page.getByRole("region", { name: "Recent jobs" }).getByRole("link")
  ).toHaveCount(4)
  await expect(page.getByText("Finish setting up")).toBeHidden()
  await axe(page)
})

test("a new employer gets a setup checklist they can hide", async ({
  page,
  api,
  signInAs,
}) => {
  await api({
    "GET /user/v1/employer_dashboard_cards/": (route) =>
      reply(route, {
        data: { active_jobs: 0, in_active_jobs: 0, total_applications: 0 },
      }),
    "GET /payment/v1/employer_credits/": (route) =>
      reply(route, { data: { available_credits: 2 } }),
  })
  await signInAs("employer")
  await page.goto("/employer/dashboard")

  await expect(page.getByText("1 of 2 done")).toBeVisible()
  await expect(page.getByText("Credits are running low")).toBeVisible()
  const attention = page.getByRole("region", { name: "Needs your attention" })
  // the checklist already asks for the first job
  const post = attention.getByRole("link", { name: "Post a job" })
  await expect(post).toBeHidden()

  await page.getByRole("button", { name: "Hide" }).click()
  await expect(page.getByText("Finish setting up")).toBeHidden()
  await expect(post).toHaveAttribute("href", "/employer/jobs/new")
  await page.reload()
  await expect(page.getByText("Credits are running low")).toBeVisible()
  await expect(page.getByText("Finish setting up")).toBeHidden()
})

test("a job about to close asks for a new deadline", async ({
  page,
  api,
  signInAs,
}) => {
  const jobs = fixture("user.v1.employer_jobs.json") as {
    data: { results: Record<string, unknown>[] }
  }
  const soon = new Date()
  soon.setDate(soon.getDate() + 3)
  const deadline = [
    soon.getFullYear(),
    String(soon.getMonth() + 1).padStart(2, "0"),
    String(soon.getDate()).padStart(2, "0"),
  ].join("-")
  await api({
    // the closing job is on the second page, which the recent list never loads
    "GET /user/v1/employer_jobs/": (route) => {
      const second =
        new URL(route.request().url()).searchParams.get("page") === "2"
      return reply(route, {
        data: {
          ...jobs.data,
          total_pages: 2,
          results: jobs.data.results
            .filter((job) => (job.id === 101) === second)
            .map((job) =>
              second ? { ...job, application_deadline: deadline } : job
            ),
        },
      })
    },
  })
  await signInAs("employer")
  await page.goto("/employer/dashboard")

  const attention = page.getByRole("region", { name: "Needs your attention" })
  await expect(
    attention.getByText("Senior React Developer closes in 3 days")
  ).toBeVisible()
  await expect(page.getByText("You're all caught up.")).toBeHidden()
  await expect(
    attention.getByRole("link", { name: /Extend deadline/ })
  ).toHaveAttribute("href", "/employer/jobs/101/edit")
  await axe(page)
})

test("a balance that fails to load keeps Add credits working", async ({
  page,
  api,
  signInAs,
}) => {
  await api({
    "GET /payment/v1/employer_credits/": (route) =>
      reply(route, { success: false }, 500),
  })
  await signInAs("employer")
  await page.goto("/employer/dashboard")

  await expect(page.getByText("Your balance didn't load.")).toBeVisible()
  await expect(page.getByText("You're all caught up.")).toBeHidden()
  await expect(
    page
      .getByRole("region", { name: "Credits" })
      .getByRole("link", { name: "Add credits" })
  ).toHaveAttribute("href", "/employer/billing")
  await expect(page.getByText("Applications received")).toBeVisible()
})

test("tips show once each and can be brought back", async ({
  page,
  signInAs,
}) => {
  test.skip(
    test.info().project.name === "mobile",
    "the account menu sits in the collapsed sidebar"
  )
  await signInAs("employer", { tips: true })
  await page.goto("/employer/dashboard")

  const tip = page.getByRole("dialog", { name: "Jump anywhere" })
  await expect(tip).toBeVisible()
  await tip.getByRole("button", { name: "Got it" }).click()
  await page
    .getByRole("dialog", { name: "Your credit balance" })
    .getByRole("button", { name: "Got it" })
    .click()

  await page.reload()
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(page.getByRole("dialog")).toHaveCount(0)

  await page.getByRole("button", { name: "Account menu" }).click()
  await page.getByRole("menuitem", { name: "Show tips again" }).click()
  await expect(
    page.getByRole("dialog", { name: "Jump anywhere" })
  ).toBeVisible()
})
