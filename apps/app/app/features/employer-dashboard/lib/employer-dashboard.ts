import { LOW_CREDITS } from "@/lib/credits"

export interface ClosingJob {
  id: string
  title: string
  /** whole days until the last day to apply; 0 is today */
  days: number
}

export type Attention =
  | { key: "creditsOut" | "creditsLow" | "noOpenJobs" | "noJobs" }
  | { key: "closing"; job: ClosingJob }

// the soonest few; the next ones show as these are dealt with
const MAX_CLOSING = 3

export function attentionOf({
  credits,
  openJobs,
  closedJobs,
  closing,
}: {
  credits: number | undefined
  openJobs: number
  closedJobs: number
  closing: ClosingJob[]
}): Attention[] {
  const items: Attention[] = []
  if (credits !== undefined && credits <= LOW_CREDITS)
    items.push({ key: credits === 0 ? "creditsOut" : "creditsLow" })
  if (openJobs === 0)
    items.push({ key: closedJobs > 0 ? "noOpenJobs" : "noJobs" })
  for (const job of closing.slice(0, MAX_CLOSING))
    items.push({ key: "closing", job })
  return items
}

type StepKey = "account" | "job"
type StepState = "done" | "todo"

export interface Step {
  key: StepKey
  state: StepState
}

export function setupSteps({ hasJobs }: { hasJobs: boolean }): Step[] {
  return [
    { key: "account", state: "done" },
    { key: "job", state: hasJobs ? "done" : "todo" },
  ]
}
