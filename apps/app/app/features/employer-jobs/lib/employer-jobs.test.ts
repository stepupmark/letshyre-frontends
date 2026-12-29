import { describe, expect, it } from "vitest"

import type { Job } from "../schemas/employer-jobs.schema"
import { closingSoon } from "./employer-jobs"

const today = new Date(2026, 11, 28)
const job = (id: string, rest: Partial<Job>) =>
  ({ id, title: id, status: "Open", ...rest }) as Job

describe("closingSoon", () => {
  it("lists open jobs that close within a week, soonest first", () => {
    const jobs = [
      job("week", { application_deadline: "2027-01-04" }),
      job("later", { application_deadline: "2027-01-05" }),
      job("today", { deadline: "2026-12-28" }),
      job("past", { application_deadline: "2026-12-27" }),
      job("paused", {
        application_deadline: "2026-12-30",
        status: "Paused",
      }),
      job("none", {}),
    ]
    expect(closingSoon(jobs, today).map(({ id, days }) => [id, days])).toEqual([
      ["today", 0],
      ["week", 7],
    ])
  })
})
