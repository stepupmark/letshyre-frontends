import { expect, it } from "vitest"

import { statusOf } from "./applicants"

it("reads the API's status in any case, and no status as applied", () => {
  expect(statusOf("SHORTLISTED")).toEqual({ key: "shortlisted", tone: "info" })
  expect(statusOf(" Rejected ")).toEqual({ key: "rejected", tone: "danger" })
  expect(statusOf(null)).toEqual({ key: "applied", tone: "neutral" })
  expect(statusOf("")).toEqual({ key: "applied", tone: "neutral" })
})

it("shows a status it doesn't know as the API wrote it", () => {
  expect(statusOf("On hold")).toEqual({
    key: null,
    tone: "neutral",
    text: "On hold",
  })
})
