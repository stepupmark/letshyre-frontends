import { HttpError, NetworkError, TimeoutError } from "@workspace/api"

import { bandOf } from "@/lib/score-band"

import type { Match } from "../schemas/job-matches.schema"

export const matchScore = (match: Match) =>
  match.ai_match?.ai_matching_score ?? match.score ?? 0

export const bestInterview = (match: Match) => {
  const scores = (match.interview_attempts ?? [])
    .map((attempt) => attempt.overall_score)
    .filter((score): score is number => score != null)
  return scores.length ? Math.max(...scores) : null
}

export const unlockProgress = (match: Match) => {
  const attempts = match.interview_attempts ?? []
  return {
    unlocked: attempts.filter((a) => a.unlocked === true).length,
    total: attempts.length,
  }
}

export const BANDS = ["all", "strong", "partial", "low"] as const
export type BandFilter = (typeof BANDS)[number]

export function bandCounts(matches: Match[]) {
  const counts: Record<BandFilter, number> = {
    all: 0,
    strong: 0,
    partial: 0,
    low: 0,
  }
  for (const match of matches) {
    counts.all += 1
    counts[bandOf(matchScore(match))] += 1
  }
  return counts
}

// which message the pool shows when matching fails
export const failureOf = (error: unknown) => {
  if (
    error instanceof TimeoutError ||
    (error instanceof HttpError && error.status === 504)
  )
    return "errorSlow"
  return error instanceof NetworkError ? "errorBody" : "errorServer"
}

// the list only counts unlocked attempts, so which ones get marked doesn't show
export const withUnlocked = (match: Match, count: number): Match => {
  let left = count
  return {
    ...match,
    interview_attempts: match.interview_attempts?.map((attempt) =>
      !attempt.unlocked && left-- > 0 ? { ...attempt, unlocked: true } : attempt
    ),
  }
}
