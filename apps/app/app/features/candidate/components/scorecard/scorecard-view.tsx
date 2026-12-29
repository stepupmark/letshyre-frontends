import { safeUrl } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"
import { cn } from "@workspace/ui/lib/utils"
import { useState, type ReactNode } from "react"

import { useActiveChapter } from "../../hooks/use-active-chapter"
import {
  answered,
  answeredCount,
  chaptersOf,
  isWrong,
  type ChapterId,
  type Viewer,
} from "../../lib/scorecard"
import type { Scorecard } from "../../schemas/scorecard.schema"
import { Recording } from "../recording/recording"
import { RecordingLength } from "../recording/recording-length"
import { Answers } from "./answers"
import { Chapter } from "./chapter"
import { ChapterPills, ChapterRail } from "./chapter-rail"
import { Insights } from "./insights"
import { Profile } from "./profile"
import { Communication, JobFit, QuestionTypes } from "./scores"
import { Verdict } from "./verdict"

export function ScorecardView({
  report,
  viewer = "employer",
  actions,
  footer,
  onRefresh,
}: {
  report: Scorecard
  viewer?: Viewer
  actions?: ReactNode
  footer?: ReactNode
  onRefresh?: () => void
}) {
  const own = viewer === "candidate"
  const { t } = useTranslation("scorecard")
  const questions = answered(report.category_scores?.question_breakdown ?? [])
  // the candidate's own copy has never shown the recording
  const video = own ? null : safeUrl(report.interview_video)
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [length, setLength] = useState<number | null>(null)
  const chapters = chaptersOf(report, { own, video: video !== null })

  const probe = () => {
    setOnlyWrong(true)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    document
      .getElementById("answers")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" })
    document.getElementById("answers-title")?.focus({ preventScroll: true })
  }

  const hintOf = (id: ChapterId) =>
    own && id !== "recording" && id !== "profile"
      ? t(`chaptersYours.${id}`)
      : t(`chapters.${id}`)

  const titleOf = (id: ChapterId) =>
    id === "match" && report.matched_job_title
      ? t("match.headingFor", { job: report.matched_job_title })
      : t(`${id === "communication" ? "metrics" : id}.heading`)

  const bodyOf = (id: ChapterId): ReactNode => {
    switch (id) {
      case "match":
        return report.ai_match && <JobFit match={report.ai_match} />
      case "communication":
        return <Communication report={report} />
      case "types":
        return <QuestionTypes report={report} />
      case "insights":
        return <Insights report={report} own={own} />
      case "recording":
        return (
          video && (
            <Recording
              src={video}
              onRefresh={onRefresh}
              onDuration={setLength}
            />
          )
        )
      case "profile":
        return <Profile report={report} />
      case "answers":
        return null
    }
  }

  const chapterOf = (id: ChapterId) => (
    <Chapter
      key={id}
      id={id}
      title={titleOf(id)}
      hint={hintOf(id)}
      action={
        id === "recording" && length !== null ? (
          <RecordingLength seconds={length} />
        ) : undefined
      }
    >
      {bodyOf(id)}
    </Chapter>
  )

  const paired =
    own && chapters.includes("communication") && chapters.includes("types")

  const rail = own
    ? []
    : [
        { id: "summary", label: t("toc.summary") },
        ...chapters.map((id) => ({
          id,
          // the rail is narrow, so the match chapter drops the job title there
          label: id === "match" ? t("match.heading") : titleOf(id),
        })),
        { id: "answers", label: t("answers.heading") },
      ]
  const active = useActiveChapter(rail.map((item) => item.id))

  return (
    <div
      className={cn(
        "grid gap-10",
        !own && "xl:grid-cols-[12rem_minmax(0,1fr)] xl:gap-12"
      )}
    >
      {!own && <ChapterRail items={rail} active={active} />}

      <article className="flex min-w-0 flex-col gap-14 sm:gap-16">
        <div className="flex flex-col gap-4">
          <Verdict
            report={report}
            own={own}
            answeredCount={answeredCount(questions)}
            actions={actions}
            onProbe={questions.some(isWrong) ? probe : undefined}
          />
          {!own && <ChapterPills items={rail} active={active} />}
        </div>

        {chapters.map((id) => {
          if (!paired || (id !== "communication" && id !== "types"))
            return chapterOf(id)
          if (id === "types") return null
          return (
            <div
              key={id}
              className="grid gap-14 sm:gap-16 xl:grid-cols-2 xl:gap-12"
            >
              {chapterOf("communication")}
              {chapterOf("types")}
            </div>
          )
        })}

        <Answers
          questions={questions}
          own={own}
          onlyWrong={onlyWrong}
          onFilter={setOnlyWrong}
        />
        {footer}
      </article>
    </div>
  )
}
