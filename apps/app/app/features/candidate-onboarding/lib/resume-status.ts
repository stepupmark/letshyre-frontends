import type { z } from "zod"

import type { statusSchema } from "../schemas/candidate-onboarding.schema"

export type ResumeProblemReason = "incomplete" | "not-resume" | "error"

export type ResumeStatus =
  | { kind: "pending" }
  | { kind: "ready"; resumeId: string; roles: string[] }
  | {
      kind: "failed"
      reason: ResumeProblemReason
      message: string | null
      missing: string[]
    }

const tidy = (items: string[]) => [
  ...new Set(items.map((item) => item.trim()).filter(Boolean)),
]

// The API has no error code yet; this exact message with no missing fields means the file isn't a resume.
const NOT_A_RESUME = "invalid resume"

function failure(message: string, missing: string[]): ResumeProblemReason {
  if (missing.length > 0) return "incomplete"
  if (message.toLowerCase() === NOT_A_RESUME) return "not-resume"
  return "error"
}

export function toResumeStatus(
  raw: z.infer<typeof statusSchema>
): ResumeStatus {
  const state = raw.status.toLowerCase()
  const message = raw.error_message?.trim() ?? ""
  const missing = tidy(raw.missing_fields)
  const failed = {
    kind: "failed" as const,
    reason: failure(message, missing),
    message: message === "" ? null : message,
    missing,
  }
  if (state === "failed") return failed
  if (state !== "completed") return { kind: "pending" }
  if (raw.ai_resume_id == null || raw.ai_resume_id === "")
    return { ...failed, reason: "error" }
  return {
    kind: "ready",
    resumeId: String(raw.ai_resume_id),
    roles: tidy(
      raw.suggested_roles?.suggested_roles ?? raw.suggested_roles?.roles ?? []
    ),
  }
}
