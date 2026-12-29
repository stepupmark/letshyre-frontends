import { HttpError } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"
import * as m from "motion/react-m"
import { useState, type ReactNode } from "react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { EmptyState } from "@/components/empty-state"
import { QueryState } from "@/components/query-state"
import { buttonLink } from "@/lib/button-link"
import { duration, ease } from "@/lib/motion"

import { useJob } from "../../hooks/use-job"
import { type JobDetail } from "../../schemas/candidate-jobs.schema"
import { ApplyPanel } from "./apply-panel"
import { JobAbout } from "./job-about"
import { JobFactsList } from "./job-facts-list"
import { JobHeader } from "./job-header"
import { JobPageSkeleton } from "./job-page-skeleton"

const GONE = [400, 403, 404]

export function JobPage({
  jobId,
  interviews,
  onRecheck,
}: {
  jobId: string | null
  /** finished interviews; undefined while unknown, and the API still decides */
  interviews?: number
  onRecheck: () => void
}) {
  const { t } = useTranslation(["candidateJobs", "common"])
  const job = useJob(jobId)

  const gone =
    jobId === null ||
    (job.error instanceof HttpError && GONE.includes(job.error.status))
  if (gone)
    return (
      <>
        <title>{`${t("job.notFoundTitle")} · ${t("common:appName")}`}</title>
        <EmptyState
          page
          title={t("job.notFoundTitle")}
          description={t("job.notFoundBody")}
          action={
            <AppLink
              to={href("/candidate/jobs")}
              className={buttonLink({ variant: "outline" })}
            >
              {t("next.findJobs")}
            </AppLink>
          }
        />
      </>
    )

  return (
    <QueryState
      page
      query={job}
      skeleton={<JobPageSkeleton />}
      error={{ title: t("job.errorTitle"), body: t("common:state.errorBody") }}
    >
      {(data) => (
        <Loaded job={data} interviews={interviews} onRecheck={onRecheck} />
      )}
    </QueryState>
  )
}

function Loaded({
  job,
  interviews,
  onRecheck,
}: {
  job: JobDetail
  interviews?: number
  onRecheck: () => void
}) {
  const { t } = useTranslation(["candidateJobs", "common"])
  // how many interviews there were when the API refused; a new one lifts it
  const [refusedAt, setRefusedAt] = useState<number | null>(null)
  const needsInterview =
    interviews === 0 || (refusedAt !== null && (interviews ?? 0) <= refusedAt)

  return (
    <article className="flex flex-col gap-8">
      <title>{`${job.title ?? t("untitled")} · ${t("common:appName")}`}</title>
      <Rise index={0}>
        <JobHeader job={job} />
      </Rise>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Rise
          index={1}
          className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1"
        >
          <ApplyPanel
            job={job}
            needsInterview={needsInterview}
            onNeedsInterview={() => {
              setRefusedAt(interviews ?? 0)
              onRecheck()
            }}
          />
          <JobFactsList job={job} />
        </Rise>
        <Rise
          index={2}
          className="flex min-w-0 flex-col gap-10 sm:gap-12 lg:col-start-1 lg:row-start-1"
        >
          <JobAbout job={job} />
        </Rise>
      </div>
    </article>
  )
}

function Rise({
  index,
  className,
  children,
}: {
  index: number
  className?: string
  children: ReactNode
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.base, ease, delay: index * 0.03 }}
      className={className}
    >
      {children}
    </m.div>
  )
}
