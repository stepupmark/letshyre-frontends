import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { CalendarX2 } from "lucide-react"
import { AnimatePresence } from "motion/react"
import * as m from "motion/react-m"
import { useId } from "react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { buttonLink } from "@/lib/button-link"
import { duration, ease } from "@/lib/motion"

import { appliedOn } from "../../lib/applications"
import { isClosed } from "../../lib/job-facts"
import { stageOf } from "../../lib/job-page"
import { useApply } from "../../mutations/use-apply"
import { type JobDetail } from "../../schemas/candidate-jobs.schema"
import { NextStep } from "../application-card"
import { ApplicationStepper } from "../application-stepper"
import { InterviewFirst } from "../interview-first"

const enter = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, transition: { duration: duration.fast } },
  transition: { duration: duration.base, ease },
}

export function ApplyPanel({
  job,
  needsInterview,
  onNeedsInterview,
}: {
  job: JobDetail
  needsInterview: boolean
  onNeedsInterview: () => void
}) {
  const { t } = useTranslation("candidateJobs")
  const headingId = useId()
  const apply = useApply({ onNeedsInterview })
  const state = job.status
    ? "applied"
    : isClosed(job)
      ? "closed"
      : needsInterview
        ? "interview"
        : "apply"

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <h2 id={headingId} className="sr-only">
        {t("job.application")}
      </h2>
      <AnimatePresence mode="wait" initial={false}>
        {state === "applied" ? (
          <m.div key="applied" {...enter}>
            <Applied job={job} />
          </m.div>
        ) : state === "closed" ? (
          <m.div key="closed" {...enter}>
            <Closed />
          </m.div>
        ) : state === "interview" ? (
          <m.div key="interview" {...enter}>
            <InterviewFirst
              focus={apply.isError}
              applying={apply.isPending}
              onApply={() => {
                apply.mutate(job.id)
              }}
            />
          </m.div>
        ) : (
          <m.div key="apply" {...enter} className="flex flex-col gap-2">
            <Button
              className="h-10 w-full"
              disabled={apply.isPending}
              onClick={() => {
                apply.mutate(job.id)
              }}
            >
              {apply.isPending && <Spinner />}
              {apply.isPending ? t("apply.sending") : t("apply.button")}
            </Button>
            <p className="text-center text-xs text-pretty text-muted-foreground">
              {t("apply.note")}
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Applied({ job }: { job: JobDetail }) {
  const { t } = useTranslation("candidateJobs")
  const locale = useLocale()
  const stage = stageOf(job.status)
  const applied = appliedOn(job, locale)

  return (
    <div role="status" className="flex flex-col gap-4 text-sm">
      <p className="font-medium">{t("job.application")}</p>
      <ApplicationStepper
        stage={stage}
        vertical
        notes={
          applied
            ? { Applied: t("applications.appliedOn", { date: applied }) }
            : undefined
        }
      />
      <div className="border-t pt-3">
        <NextStep stage={stage} />
      </div>
      <AppLink
        to={href("/employee/applications")}
        className={buttonLink({ variant: "outline", className: "w-full" })}
      >
        {t("apply.track")}
      </AppLink>
    </div>
  )
}

function Closed() {
  const { t } = useTranslation("candidateJobs")
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
        >
          <CalendarX2 className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium">{t("job.closed")}</p>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("job.closedBody")}
          </p>
        </div>
      </div>
      <AppLink
        to={href("/employee/jobs")}
        className={buttonLink({ variant: "outline", className: "w-full" })}
      >
        {t("next.findJobs")}
      </AppLink>
    </div>
  )
}
