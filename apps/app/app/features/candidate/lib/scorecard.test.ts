import { describe, expect, it } from "vitest"

import type { Question, Scorecard } from "../schemas/scorecard.schema"
import { answered, chaptersOf, takeaways } from "./scorecard"

const q = (fields: Partial<Question>) => fields as Question

describe("answered", () => {
  it("drops the unanswered tail so an early exit isn't scored as zeros", () => {
    const questions = [
      q({ type: "MCQ", answer_provided: "A" }),
      q({ type: "AUDIO", is_dummy_audio: false }),
      q({ type: "TYPING", answer_provided: "" }),
      q({ type: "AUDIO", is_dummy_audio: true }),
    ]
    expect(answered(questions)).toHaveLength(2)
  })

  it("keeps a question skipped midway and everything after it", () => {
    const questions = [
      q({ type: "MCQ", answer_provided: "A" }),
      q({ type: "TYPING", answer_provided: "" }),
      q({ type: "MCQ", answer_provided: "B" }),
    ]
    expect(answered(questions)).toHaveLength(3)
  })

  it("treats placeholder audio as unanswered", () => {
    expect(answered([q({ type: "AUDIO", is_dummy_audio: true })])).toEqual([])
  })
})

describe("takeaways", () => {
  it("skips blank items and keeps a zero match score", () => {
    const report = {
      category_scores: {
        strengths: ["  ", " Clear structure "],
        areas_for_improvement: [],
      },
      ai_match: { ai_matching_score: 0 },
    } as unknown as Scorecard
    expect(takeaways(report)).toEqual({
      strength: "Clear structure",
      gap: null,
      match: 0,
    })
  })
})

describe("chaptersOf", () => {
  const report = {
    ai_match: { ai_matching_score: 70 },
    category_scores: {
      section_summary: { mcq: { count: 2 } },
      recommendations: ["Ask about testing"],
    },
  } as unknown as Scorecard

  it("shows an employer every chapter the report has data for", () => {
    expect(chaptersOf(report, { own: false, video: true })).toEqual([
      "match",
      "communication",
      "types",
      "insights",
      "recording",
      "profile",
    ])
  })

  it("keeps recommendations, the recording and the profile from the candidate", () => {
    expect(chaptersOf(report, { own: true, video: false })).toEqual([
      "match",
      "communication",
      "types",
    ])
  })
})
