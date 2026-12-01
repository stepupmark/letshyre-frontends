import type { JobDetail } from "../schemas/candidate-jobs.schema"
import type { Stage } from "./applications"
import { statusOf } from "./job-facts"

const BULLET = /^(?:[-*•·▪◦]|\d+[.)])\s+/

/** Employers paste descriptions as one duty per line, often with their own bullets. */
export const linesOf = (description: string | null | undefined) =>
  (description ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim().replace(BULLET, "").trim())
    .filter(Boolean)

export const stageOf = (status: string | null | undefined): Stage => {
  const known = statusOf(status)
  if (known === "Hired") return "Selected"
  if (known === "Reserved") return "Shortlisted"
  return known ?? "Applied"
}

export const regionOf = (job: JobDetail) => {
  const address = (job.location ?? "").toLowerCase()
  return [job.city, job.state, job.country]
    .filter((part): part is string => Boolean(part?.trim()))
    .filter((part) => !address.includes(part.toLowerCase()))
    .join(", ")
}

/** The list the candidate opened the job from, with its filters; the topbar covers the rest. */
export const backOf = (
  state: unknown
): { to: string; label: "results" | "applications" } | null => {
  const from =
    typeof state === "object" && state !== null && "from" in state
      ? state.from
      : null
  if (typeof from === "string" && from.startsWith("/")) {
    const path = from.split(/[?#]/)[0]
    if (path === "/employee/jobs") return { to: from, label: "results" }
    if (path === "/employee/applications")
      return { to: from, label: "applications" }
  }
  return null
}
