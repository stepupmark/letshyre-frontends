import { describe, expect, it } from "vitest"

import type { ScorecardItem } from "../schemas/candidate.schema"
import { newestFirst } from "./scorecards"

const item = (fields: Partial<ScorecardItem>) =>
  ({ id: "1", overall_score: null, ...fields }) as ScorecardItem

describe("newestFirst", () => {
  it("compares real times, not strings, and puts undated last", () => {
    const sorted = newestFirst([
      item({ id: "a", created_at: "2026-08-02T10:00:00Z" }),
      item({ id: "b", created_at: null }),
      item({ id: "c", created_at: "2026-09-20T15:30:00+05:30" }),
      item({ id: "d", created_at: "2026-09-20" }),
    ])
    expect(sorted.map((s) => s.id)).toEqual(["c", "d", "a", "b"])
  })
})
