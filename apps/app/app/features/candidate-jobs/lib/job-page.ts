import type { JobDetail } from "../schemas/candidate-jobs.schema"

const BULLET = /^(?:[-*•·▪◦]|\d+[.)])\s+/

/** Employers paste descriptions as one duty per line, often with their own bullets. */
export const linesOf = (description: string | null | undefined) =>
  (description ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim().replace(BULLET, "").trim())
    .filter(Boolean)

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
    if (path === "/candidate/jobs") return { to: from, label: "results" }
    if (path === "/candidate/applications")
      return { to: from, label: "applications" }
  }
  return null
}
