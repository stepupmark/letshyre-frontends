import { parseIsoDate, startOfToday } from "@/lib/date"
import type { FileRules } from "@/lib/file-rules"

import type { Job } from "../schemas/employer-jobs.schema"
import type { JobStatus } from "../types"

// ids go into request paths, so anything odd in a URL is a not-found
export const isJobId = (value: string | undefined): value is string =>
  /^[\w-]{1,64}$/.test(value ?? "")

const CLOSING_SOON = 7

/** Open jobs whose last day to apply is within a week, soonest first. */
export const closingSoon = (jobs: Job[], today = startOfToday()) =>
  jobs
    .flatMap((job) => {
      const deadline = parseIsoDate(
        (job.application_deadline ?? job.deadline ?? "").slice(0, 10)
      )
      if (!deadline || !job.title || statusOf(job) !== "open") return []
      const days = Math.round(
        (deadline.getTime() - today.getTime()) / 86_400_000
      )
      return days >= 0 && days <= CLOSING_SOON
        ? [{ id: job.id, title: job.title, days }]
        : []
    })
    .toSorted((a, b) => a.days - b.days)

export const statusOf = (job: Job): JobStatus => {
  const status = (job.status ?? "open").toLowerCase()
  return status === "paused" || status === "closed" ? status : "open"
}

export function bulkTargets(jobs: Job[], ids: string[]) {
  const picked = jobs.filter((job) => ids.includes(job.id))
  const targets = (["open", "paused", "closed"] as const).filter((status) =>
    picked.some((job) => statusOf(job) !== status)
  )
  return { targets, picked }
}

export const capitalised = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1)

export const JOB_TABS = ["all", "open", "paused", "closed"] as const

export const JD_RULES: FileRules = {
  accept: [".pdf", ".doc", ".docx"],
  maxBytes: 5 * 1024 * 1024,
}
