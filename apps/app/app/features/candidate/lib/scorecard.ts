import type { Question, Scorecard } from "../schemas/scorecard.schema"

export type Viewer = "employer" | "candidate"

export const MCQ = new Set(["MCQ", "MCQ_PSEUDOCODE", "PSEUDOCODE_MCQ"])
// these arrive as Markdown problem statements, too long for the trigger line
export const RICH = new Set(["CODING", "MCQ_PSEUDOCODE", "PSEUDOCODE_MCQ"])

const TYPES = [
  "mcq",
  "mcq_pseudocode",
  "pseudocode_mcq",
  "coding",
  "typing",
  "audio",
] as const
export const SECTIONS = [
  "mcq",
  "pseudocode_mcq",
  "coding",
  "typing",
  "audio",
] as const

export const METRICS = [
  ["clarity", "clarity"],
  ["relevance", "relevance"],
  ["confidence", "confidence"],
  ["depth_of_thought", "depth"],
  ["key_concept_coverage", "keyConcept"],
] as const

export type QuestionType = (typeof TYPES)[number]

export const upperType = (q: Question) => (q.type ?? "").toUpperCase()

export const typeOf = (q: Question): QuestionType | null => {
  const type = (q.type ?? "").toLowerCase()
  return (TYPES as readonly string[]).includes(type)
    ? (type as QuestionType)
    : null
}

export const isMarked = (q: Question) =>
  typeof q.is_correct === "boolean" || MCQ.has(upperType(q))

// older reports leave spoken, typed and coding answers unmarked; an unmarked
// multiple choice answer was never picked
export const isWrong = (q: Question) =>
  q.is_correct === false || (MCQ.has(upperType(q)) && q.is_correct == null)

export const hasItems = <T>(list: T[] | null | undefined): list is T[] =>
  Array.isArray(list) && list.length > 0

const unanswered = (q: Question) =>
  upperType(q) === "AUDIO"
    ? q.is_dummy_audio === true
    : q.answer_provided === ""

// an interview that ended early shouldn't read as a row of zero scores, but a
// question skipped midway still counts
export function answered(questions: Question[]) {
  return questions.slice(0, questions.findLastIndex((q) => !unanswered(q)) + 1)
}

const unpicked = (q: Question) => MCQ.has(upperType(q)) && !q.answer_provided

export const answeredCount = (questions: Question[]) =>
  questions.filter((q) => !unanswered(q) && !unpicked(q)).length

export const headlineOf = (markdown: string | null | undefined) => {
  const line = markdown?.split("\n").find((text) => text.trim())
  if (!line || line.trim().startsWith("```")) return null
  return (
    line
      .replace(/^\s*#+\s*/, "")
      .replace(/\*\*|`/g, "")
      .trim() || null
  )
}

export const scoredSections = (report: Scorecard) =>
  SECTIONS.filter(
    (key) => (report.category_scores?.section_summary?.[key]?.count ?? 0) > 0
  )

// reports send "0 correct" for spoken, typed and coding answers nobody marked
export const isMarkedSection = (
  report: Scorecard,
  key: (typeof SECTIONS)[number]
) =>
  key === "mcq" ||
  key === "pseudocode_mcq" ||
  (report.category_scores?.question_breakdown ?? []).some(
    (q) => typeOf(q) === key && isMarked(q)
  )

export const hasCommunication = (report: Scorecard) =>
  METRICS.some(
    ([field]) => report.category_scores?.comm_metrics?.[field] != null
  )

const hasInsights = (report: Scorecard, own: boolean) => {
  const scores = report.category_scores
  return (
    hasItems(scores?.strengths) ||
    hasItems(scores?.areas_for_improvement) ||
    (!own && hasItems(scores?.recommendations))
  )
}

export type ChapterId =
  | "match"
  | "communication"
  | "types"
  | "insights"
  | "recording"
  | "profile"
  | "answers"

export function chaptersOf(
  report: Scorecard,
  { own, video }: { own: boolean; video: boolean }
) {
  const chapters: ChapterId[] = []
  if (report.ai_match) chapters.push("match")
  if (hasCommunication(report)) chapters.push("communication")
  if (scoredSections(report).length > 0) chapters.push("types")
  if (hasInsights(report, own)) chapters.push("insights")
  if (video) chapters.push("recording")
  if (!own) chapters.push("profile")
  return chapters
}

export interface Takeaways {
  strength: string | null
  gap: string | null
  match: number | null
}

const first = (list: string[] | null | undefined) =>
  list?.find((item) => item.trim())?.trim() ?? null

export function takeaways(report: Scorecard): Takeaways {
  const scores = report.category_scores
  return {
    strength: first(scores?.strengths),
    gap: first(scores?.areas_for_improvement),
    match: report.ai_match?.ai_matching_score ?? null,
  }
}
