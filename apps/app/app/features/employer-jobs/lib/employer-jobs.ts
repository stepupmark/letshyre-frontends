import type { FileRules } from "@/lib/file-rules"

import type { Job } from "../schemas/employer-jobs.schema"
import type { JobStatus } from "../types"

// ids go into request paths, so anything odd in a URL is a not-found
export const isJobId = (value: string | undefined): value is string =>
  /^[\w-]{1,64}$/.test(value ?? "")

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
