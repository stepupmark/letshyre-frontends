import { parseWith } from "@workspace/api"
import { describe, expect, it } from "vitest"

import { scorecardSchema } from "./scorecard.schema"

describe("scorecardSchema", () => {
  it("keeps the decimals a score arrives with", () => {
    const report = parseWith(scorecardSchema, {
      overall_score: 24.5,
      category_scores: {
        comm_metrics: { clarity: "87.5", relevance: "" },
        section_summary: {
          audio: { count: 4, correct: 2, section_score: 39.1 },
        },
      },
    })
    expect(report.overall_score).toBe(24.5)
    expect(report.category_scores?.comm_metrics).toEqual({
      clarity: 87.5,
      relevance: null,
    })
    expect(report.category_scores?.section_summary?.audio?.section_score).toBe(
      39.1
    )
  })
})
