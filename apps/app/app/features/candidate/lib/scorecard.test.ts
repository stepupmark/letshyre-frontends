import { describe, expect, it } from "vitest"

import type { Question, Scorecard } from "../schemas/scorecard.schema"
import { answered, chaptersOf, isMarked, isWrong, takeaways } from "./scorecard"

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

describe("isWrong", () => {
  it("counts every answer the report marks incorrect, whatever its type", () => {
    const questions = [
      "MCQ",
      "PSEUDOCODE_MCQ",
      "CODING",
      "TYPING",
      "AUDIO",
    ].map((type) => q({ type, is_correct: false }))
    expect(questions.filter(isWrong)).toHaveLength(5)
    expect(questions.every(isMarked)).toBe(true)
  })

  it("leaves unmarked spoken, typed and coding answers out", () => {
    for (const type of ["CODING", "TYPING", "AUDIO"]) {
      expect(isWrong(q({ type }))).toBe(false)
      expect(isMarked(q({ type, is_correct: null }))).toBe(false)
    }
  })

  it("counts an unmarked multiple choice answer as incorrect", () => {
    expect(isWrong(q({ type: "MCQ", is_correct: null }))).toBe(true)
    expect(isMarked(q({ type: "MCQ" }))).toBe(true)
  })

  it("never counts a correct answer", () => {
    expect(isWrong(q({ type: "AUDIO", is_correct: true }))).toBe(false)
    expect(isWrong(q({ type: "MCQ", is_correct: true }))).toBe(false)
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
