import { axe, expect, fixture, reply, test } from "./fixtures"

const FIND = "GET /user/v1/candidate_find_jobs/"
const JOB_ID = "7d1c2b9e-1111-4c1a-9a51-2f3b4c5d6e01"

test("a candidate searches, saves the search, applies and follows the application", async ({
  page,
  api,
  signInAs,
}) => {
  test.skip(
    test.info().project.name === "mobile",
    "the filter rail is desktop only; the phone test covers the sheet"
  )
  const searches: URLSearchParams[] = []
  let applied: unknown = null
  const jobs = fixture("user.v1.candidate_find_jobs.json")
  await api({
    [FIND]: async (route) => {
      searches.push(new URL(route.request().url()).searchParams)
      await reply(route, jobs)
    },
    "POST /user/v1/candidate_jobs/": async (route) => {
      applied = route.request().postDataJSON()
      await reply(route, { success: true, data: {} }, 201)
    },
  })
  await signInAs("candidate")
  await page.goto("/candidate/jobs")

  await expect(page.getByRole("heading", { name: "2 jobs" })).toBeVisible()
  await page
    .getByRole("combobox", { name: "Title, skill or keyword" })
    .fill("react")
  await page.getByRole("textbox", { name: "City" }).fill("Pune")
  await page.getByRole("button", { name: "Search", exact: true }).click()
  await expect(page).toHaveURL("/candidate/jobs?q=react&location=Pune")

  const filters = page.getByRole("complementary", { name: /Filters/ })
  await filters.getByRole("button", { name: "Job type" }).click()
  await filters.getByRole("button", { name: "Minimum salary" }).click()
  await filters.getByRole("checkbox", { name: "Full time" }).click()
  await filters.getByRole("checkbox", { name: "Remote" }).click()
  await filters.getByRole("button", { name: "6+", exact: true }).click()
  await expect(page).toHaveURL(
    "/candidate/jobs?q=react&location=Pune&type=full_time&type=remote&pay=6"
  )
  await expect.poll(() => searches.at(-1)?.get("salary_min")).toBe("6")
  expect(searches.at(-1)?.get("employment_type")).toBe("full_time,remote")
  expect(searches.at(-1)?.get("job_search")).toBe("react")

  await page.getByRole("button", { name: "Remove Remote" }).click()
  await expect(page).toHaveURL(
    "/candidate/jobs?q=react&location=Pune&type=full_time&pay=6"
  )
  await page.getByRole("button", { name: "Save search" }).click()
  await page.getByRole("button", { name: "Clear all" }).click()
  await expect(page).toHaveURL("/candidate/jobs")
  await filters
    .getByRole("button", {
      name: "react · Pune · Full time · 6+ LPA",
      exact: true,
    })
    .click()
  await expect(page).toHaveURL(
    "/candidate/jobs?q=react&location=Pune&type=full_time&pay=6"
  )
  await axe(page)

  await page.getByRole("link", { name: "Frontend Developer" }).click()
  await expect(page).toHaveURL(`/candidate/jobs/${JOB_ID}`)
  await expect(
    page.getByRole("heading", { level: 1, name: "Frontend Developer" })
  ).toBeVisible()
  await expect(page.getByText("Finch Labs", { exact: true })).toBeVisible()
  await expect(page.getByText("₹8–14 LPA")).toBeVisible()
  await expect(
    page.getByText("Ship accessible React components.")
  ).toBeVisible()
  await axe(page)

  await page.getByRole("button", { name: "Apply" }).click()
  await expect(page.getByText("Applied", { exact: true })).toBeVisible()
  expect(applied).toEqual({ job: JOB_ID })
  const application = page.getByRole("region", { name: "Your application" })
  await expect(
    application
      .getByRole("status")
      .filter({ hasText: "You've applied for this job" })
  ).toBeVisible()
  await expect(application.getByText("Shortlisted")).toHaveCount(0)

  await page.getByRole("link", { name: "Back to results" }).click()
  await expect(page).toHaveURL(
    "/candidate/jobs?q=react&location=Pune&type=full_time&pay=6"
  )
  await page.goto("/candidate/applications")
  const card = page.getByRole("article").filter({ hasText: "UI Engineer" })
  await expect(card.getByText("Kestrel Pay", { exact: true })).toBeVisible()
  await expect(card.getByText("Applied 12 Oct 2026")).toBeVisible()
  await expect(card.getByText("Shortlisted")).toHaveCount(0)
  await expect(
    page.getByRole("navigation", { name: "Application stages" })
  ).toBeVisible()
  await axe(page)
})

test("without a finished interview, Apply turns into the way to take one", async ({
  page,
  api,
  signInAs,
}) => {
  let attempts = 0
  await api({
    "POST /user/v1/candidate_jobs/": async (route) => {
      attempts++
      // refused until the interview is done, then accepted
      if (attempts > 2) {
        await reply(route, { success: true, data: {} }, 201)
        return
      }
      await reply(
        route,
        {
          success: false,
          status: 400,
          message: "Validation failed.",
          data: {
            error: [
              "You must complete an interview before applying for a job.",
            ],
          },
        },
        400
      )
    },
  })
  await signInAs("candidate")
  await page.goto("/candidate/jobs")

  await page.getByRole("link", { name: "Frontend Developer" }).click()
  await page.getByRole("button", { name: "Apply" }).click()
  const guide = page.getByRole("link", { name: "How to take the interview" })
  await expect(guide).toBeFocused()
  await expect(page.getByText("Take your AI interview first")).toBeVisible()
  await expect(page.getByText("didn't go through")).toHaveCount(0)

  // the scorecard can lag behind the interview, so applying is never blocked outright
  const retry = page.getByRole("button", { name: "Already taken it? Apply" })
  await retry.click()
  await expect(
    page.getByText("You haven't attended an AI interview yet.")
  ).toBeVisible()
  await retry.click()
  await expect(
    page
      .getByRole("region", { name: "Your application" })
      .getByRole("status")
      .filter({ hasText: "You've applied for this job" })
  ).toBeVisible()
  expect(attempts).toBe(3)
  await axe(page)
})

test("a link from before jobs had a page opens the job, and a removed job says so", async ({
  page,
  api,
  signInAs,
}) => {
  await api({
    "GET /user/v1/candidate_job_details/gone/": async (route) => {
      await reply(route, { success: false, message: "Not found." }, 404)
    },
  })
  await signInAs("candidate")
  await page.goto(`/candidate/jobs?job=${JOB_ID}`)
  await expect(page).toHaveURL(`/candidate/jobs/${JOB_ID}`)
  await expect(
    page.getByRole("heading", { level: 1, name: "Frontend Developer" })
  ).toBeVisible()

  await page.goto("/candidate/jobs/gone")
  await expect(page.getByText("This job isn't available")).toBeVisible()
  await page
    .getByRole("main")
    .getByRole("link", { name: "Find jobs", exact: true })
    .click()
  await expect(page).toHaveURL("/candidate/jobs")
})

test("on a phone, filters open in a sheet and apply as they change", async ({
  page,
  api,
  signInAs,
}) => {
  const searches: URLSearchParams[] = []
  await page.setViewportSize({ width: 360, height: 760 })
  await api({
    [FIND]: async (route) => {
      searches.push(new URL(route.request().url()).searchParams)
      await reply(route, fixture("user.v1.candidate_find_jobs.json"))
    },
  })
  await signInAs("candidate")
  await page.goto("/candidate/jobs")

  await page.getByRole("button", { name: "Filters", exact: true }).click()
  const sheet = page.getByRole("dialog", { name: "Filters" })
  await sheet.getByRole("button", { name: "Job type" }).click()
  await sheet.getByRole("checkbox", { name: "Internship" }).click()
  await sheet.getByRole("switch", { name: "Hide jobs I've applied to" }).click()
  // the two changes can go out as separate searches; the last one carries both
  await expect
    .poll(() => {
      const last = searches.at(-1)
      return [last?.get("job_type"), last?.get("employment_type")]
    })
    .toEqual(["not_applied", "internship"])
  await axe(page)
  await sheet.getByRole("button", { name: "Show 2 jobs" }).click()
  await expect(
    page.getByRole("button", { name: /Filters\s*2 filters applied/ })
  ).toBeVisible()
  await axe(page)
})

test("quick filter taps all count, and Back undoes them", async ({
  page,
  api,
  signInAs,
}) => {
  // the filters sit beside the results only on wide screens
  await page.setViewportSize({ width: 1280, height: 900 })
  await api({
    [FIND]: (route) =>
      reply(route, fixture("user.v1.candidate_find_jobs.json")),
  })
  await signInAs("candidate")
  await page.goto("/candidate/jobs")

  const internship = page.getByRole("checkbox", { name: "Internship" })
  const contract = page.getByRole("checkbox", { name: "Contract" })
  await page.getByRole("button", { name: "Job type" }).click()
  await expect(contract).toBeVisible()
  // the taps land before the first one reaches the URL, as on a slow phone
  await page.evaluate(async () => {
    const tap = async (role: string, name: string) => {
      const target = [
        ...document.querySelectorAll<HTMLElement>(`[role="${role}"]`),
      ].find((el) => el.closest("label")?.textContent.includes(name))
      if (!target) throw new Error(`no ${role} "${name}"`)
      target.click()
      await Promise.resolve()
    }
    await tap("checkbox", "Internship")
    await tap("checkbox", "Contract")
    await tap("switch", "Hide jobs")
  })
  await expect(page).toHaveURL(
    "/candidate/jobs?type=internship&type=contract&hide=applied"
  )
  await expect(internship).toBeChecked()

  await page.goBack()
  await expect(page).toHaveURL("/candidate/jobs")
  await expect(internship).not.toBeChecked()
  await contract.click()
  await expect(page).toHaveURL("/candidate/jobs?type=contract")
})

test("a candidate reads their profile as employers see it, without editing", async ({
  page,
  signInAs,
}) => {
  await signInAs("candidate")
  await page.goto("/candidate/profile")

  await expect(
    page.getByRole("heading", { level: 1, name: /Meera Iyer/ })
  ).toBeVisible()
  await expect(page.getByText("Bengaluru", { exact: true })).toBeVisible()
  await expect(page.getByRole("tab", { name: /Work/ })).toBeVisible()
  await expect(page.getByRole("button", { name: /Edit|Add/ })).toHaveCount(0)
  await axe(page)
})
