import { errorKey, normalizeMessage } from "@workspace/api"

const NEEDS_INTERVIEW = "needsInterview"
const NOT_INTERVIEWED = "notInterviewed"
const ALREADY_APPLIED = "alreadyApplied"
const PROBLEMS = [NEEDS_INTERVIEW, NOT_INTERVIEWED, ALREADY_APPLIED] as const

export type ApplyProblem = (typeof PROBLEMS)[number] | "other"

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
      // a 404 the API sends when the candidate has no scorecard yet
      {
        test: (message) => message.includes("no scorecards found"),
        key: NOT_INTERVIEWED,
      },
      {
        test: (message) => message.includes("already applied"),
        key: ALREADY_APPLIED,
      },
    ],
    fallback: "other",
  })
  return PROBLEMS.find((problem) => problem === key) ?? "other"
}

export const missingInterview = (error: unknown) => {
  const problem = applyProblem(error)
  return problem === NEEDS_INTERVIEW || problem === NOT_INTERVIEWED
}
