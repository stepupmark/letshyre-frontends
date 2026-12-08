import { errorKey, normalizeMessage } from "@workspace/api"

const NEEDS_INTERVIEW = "needsInterview"
const ALREADY_APPLIED = "alreadyApplied"

export type ApplyProblem =
  typeof NEEDS_INTERVIEW | typeof ALREADY_APPLIED | "other"

/** The backend refuses applications until the candidate has finished an interview. */
export function applyProblem(error: unknown): ApplyProblem {
  const key = errorKey(error, {
    messages: {
      [normalizeMessage(
        "You must complete an interview before applying for a job."
      ) ?? ""]: NEEDS_INTERVIEW,
    },
    heuristics: [
      {
        test: (message) =>
          message.includes("interview") &&
          /\b(complete|attend|take)\b/.test(message),
        key: NEEDS_INTERVIEW,
      },
      {
        test: (message) => message.includes("already applied"),
        key: ALREADY_APPLIED,
      },
    ],
    fallback: "other",
  })
  return key === NEEDS_INTERVIEW || key === ALREADY_APPLIED ? key : "other"
}
