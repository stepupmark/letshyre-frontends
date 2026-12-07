import type { Locator } from "@playwright/test"

import { expect, fixture, reply, serveRecording, test, watch } from "./fixtures"

const SCORECARD = "GET /user/v1/employer_unlock_candidate/31/scorecard/"

const timeOf = (video: Locator) =>
  video.evaluate((el: HTMLVideoElement) => el.currentTime)
const speedOf = (video: Locator) =>
  video.evaluate((el: HTMLVideoElement) => el.playbackRate)

test("an employer moves around a browser-recorded interview", async ({
  page,
  signInAs,
}) => {
  const problems = watch(page)
  await signInAs("employer")
  await page.goto("/employer/candidates/31/scorecard")

  const section = page.locator("#recording")
  const video = section.locator("video")
  await section.scrollIntoViewIfNeeded()
  // the fixture is a MediaRecorder WebM, which reports no duration on its own
  await expect(section.getByText(/^Length 0:2\d$/)).toBeVisible()
  await expect.poll(() => timeOf(video)).toBe(0)

  const forward = section.getByRole("button", { name: "Forward 10 seconds" })
  await forward.click()
  await forward.click()
  await expect.poll(() => timeOf(video)).toBeCloseTo(20, 0)
  await section.getByRole("button", { name: "Back 10 seconds" }).click()
  await expect.poll(() => timeOf(video)).toBeCloseTo(10, 0)

  await video.focus()
  await page.keyboard.press("j")
  await expect.poll(() => timeOf(video)).toBe(0)
  await page.keyboard.press("l")
  await expect.poll(() => timeOf(video)).toBeCloseTo(10, 0)

  await section.getByRole("combobox", { name: "Speed" }).click()
  await page.getByRole("option", { name: "1.5×" }).click()
  await expect.poll(() => speedOf(video)).toBe(1.5)
  await video.focus()
  await page.keyboard.press("Shift+Comma")
  await expect.poll(() => speedOf(video)).toBe(1.25)

  await page.reload()
  await section.scrollIntoViewIfNeeded()
  await expect(section.getByText(/^Length/)).toBeVisible()
  await expect.poll(() => speedOf(video)).toBe(1.25)
  expect(problems).toEqual([])
})

test("an expired recording link says so and a retry gets a new one", async ({
  page,
  api,
  signInAs,
}) => {
  const body = fixture("user.v1.employer_unlock_candidate.31.scorecard.json")
  const report = body.data as { candidate_interview_video: string }
  const fresh = report.candidate_interview_video
  const expired = `${fresh}?X-Amz-Date=20200101T000000Z&X-Amz-Expires=60`
  let calls = 0
  await api({
    [SCORECARD]: async (route) => {
      calls += 1
      report.candidate_interview_video = calls === 1 ? expired : fresh
      await reply(route, body)
    },
    "GET /recordings/31.mp4": async (route) => {
      if (route.request().url().includes("X-Amz-Expires"))
        return route.fulfill({ status: 403, body: "" })
      await serveRecording(route)
    },
  })
  await signInAs("employer")
  await page.goto("/employer/candidates/31/scorecard")

  const section = page.locator("#recording")
  await section.scrollIntoViewIfNeeded()
  await expect(
    section.getByText("The link to this recording has expired.")
  ).toBeVisible()
  await section.getByRole("button", { name: "Try again" }).click()
  await expect(section.getByText(/^Length 0:2\d$/)).toBeVisible()
  expect(calls).toBe(2)
})
