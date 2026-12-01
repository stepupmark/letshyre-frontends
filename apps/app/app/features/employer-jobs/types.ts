import type { JOB_TABS } from "./lib/employer-jobs"

export type JobStatus = "open" | "paused" | "closed"

export type JobTab = (typeof JOB_TABS)[number]
