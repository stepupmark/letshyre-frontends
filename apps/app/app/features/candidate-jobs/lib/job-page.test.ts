import { expect, test } from "vitest"

import { backOf, linesOf } from "./job-page"

test("a description splits into one duty per line, without the employer's bullets", () => {
  expect(
    linesOf("Run PCR assays.\r\n\r\n• Keep SOPs current.\n  2. Write reports. ")
  ).toEqual(["Run PCR assays.", "Keep SOPs current.", "Write reports."])
  expect(linesOf("   ")).toEqual([])
  expect(linesOf(null)).toEqual([])
})

test("the back link only returns to the lists a job opens from", () => {
  expect(backOf({ from: "/candidate/jobs?q=react&page=2" })).toEqual({
    to: "/candidate/jobs?q=react&page=2",
    label: "results",
  })
  expect(
    backOf({ from: "/candidate/applications?status=selected" })?.label
  ).toBe("applications")
  for (const state of [
    null,
    { from: "https://evil.test/candidate/jobs" },
    { from: "/employer/jobs" },
  ])
    expect(backOf(state)).toBeNull()
})
