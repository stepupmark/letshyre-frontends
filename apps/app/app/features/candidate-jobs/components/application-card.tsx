import { useLocale, useTranslation } from "@workspace/i18n/react"
import { ChevronRight } from "lucide-react"

import { joinFacts } from "@/lib/facts"

import { useJobFacts } from "../hooks/use-job-facts"
import { appliedOn } from "../lib/applications"
import { companyOf } from "../lib/candidate-jobs"
import { statusOf } from "../lib/job-facts"
import { type Job } from "../schemas/candidate-jobs.schema"
import { ApplicationStatus, CompanyLogo, Highlight, JobLink } from "./job-parts"

export function ApplicationCard({ job, query }: { job: Job; query: string }) {
  const { t } = useTranslation("candidateJobs")
  const locale = useLocale()
  const facts = useJobFacts(job)
  const company = companyOf(job)
  const applied = appliedOn(job, locale)
  const meta = joinFacts(locale, [facts.location, facts.salary])
  const status = statusOf(job.status)
  const extra = status === "Hired" || status === "Reserved" ? status : null

  return (
    <article className="group relative flex flex-col gap-4 rounded-lg border bg-card p-4 transition-colors duration-200 hover:border-foreground/25 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 sm:p-5">
      <div className="flex items-start gap-4">
        <CompanyLogo job={job} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 text-base font-semibold tracking-tight text-pretty">
              <JobLink id={job.id}>
                <Highlight text={job.title ?? t("untitled")} query={query} />
              </JobLink>
            </h3>
            {extra && (
              <span className="shrink-0">
                <ApplicationStatus status={extra} />
              </span>
            )}
          </div>
          {company && (
            <p className="truncate text-sm font-medium text-muted-foreground">
              <Highlight text={company} query={query} />
            </p>
          )}
          {meta && (
            <p className="truncate text-sm text-muted-foreground tabular-nums">
              {meta}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t pt-3 text-xs text-muted-foreground">
        {applied && job.applied_at ? (
          <time dateTime={job.applied_at} className="tabular-nums">
            {t("applications.appliedOn", { date: applied })}
          </time>
        ) : (
          <span />
        )}
        <span
          aria-hidden="true"
          className="flex items-center gap-0.5 font-medium text-foreground"
        >
          {t("applications.viewJob")}
          <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
        </span>
      </div>
    </article>
  )
}
