import { expect, it } from "vitest"

import { statusSchema } from "../schemas/candidate-onboarding.schema"
import { toResumeStatus } from "./resume-status"

const read = (data: Record<string, unknown>) =>
  toResumeStatus(statusSchema.parse(data))

const failedJob = (
  error_message: string | null,
  missing_fields: string[] | null
) => ({
  status: "failed",
  ai_resume_id: null,
  error_message,
  missing_fields,
  suggested_roles: {},
})

it("keeps polling until the job completes or fails", () => {
  expect(read({ status: "processing" })).toEqual({ kind: "pending" })
})

it("reads missing fields as a resume that needs those details", () => {
  expect(read(failedJob("Invalid resume", ["phone number", "email"]))).toEqual({
    kind: "failed",
    reason: "incomplete",
    message: "Invalid resume",
    missing: ["phone number", "email"],
  })
})

it("reads an invalid resume with nothing missing as a file that isn't a resume", () => {
  for (const missing of [[], null])
    expect(read(failedJob("Invalid Resume ", missing))).toMatchObject({
      reason: "not-resume",
      missing: [],
    })
})

it("reads any other failure as an error, whether missing fields are empty or null", () => {
  for (const missing of [[], null])
    expect(read(failedJob("Internal Server Error", missing))).toEqual({
      kind: "failed",
      reason: "error",
      message: "Internal Server Error",
      missing: [],
    })
  expect(read(failedJob(null, null))).toMatchObject({
    reason: "error",
    message: null,
  })
})

it("drops blank and repeated fields and an empty message", () => {
  expect(read(failedJob(" ", [" email ", "", "email"]))).toEqual({
    kind: "failed",
    reason: "incomplete",
    message: null,
    missing: ["email"],
  })
})

it("reads a completed job's resume id and suggested roles", () => {
  expect(
    read({
      status: "completed",
      ai_resume_id: "be595694-6bee-4de1-b82e-c8a4b1761885",
      error_message: null,
      missing_fields: [],
      suggested_roles: {
        success: true,
        suggested_roles: [
          "Design Engineer",
          " Design Engineer",
          "Production Engineer",
        ],
      },
    })
  ).toEqual({
    kind: "ready",
    resumeId: "be595694-6bee-4de1-b82e-c8a4b1761885",
    roles: ["Design Engineer", "Production Engineer"],
  })
})

it("treats a completed job without a resume id as failed", () => {
  expect(
    read({ status: "completed", ai_resume_id: null, suggested_roles: {} })
  ).toEqual({ kind: "failed", reason: "error", message: null, missing: [] })
})
