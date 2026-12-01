import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Building2, MapPin } from "lucide-react"
import { href, useLocation } from "react-router"

import { BackLink } from "@/components/back-link"
import { CopyButton } from "@/components/copy-button"
import { StatusBadge } from "@/components/status-badge"
import { relativeTime } from "@/lib/relative-time"

import { useJobFacts } from "../../hooks/use-job-facts"
import { companyOf } from "../../lib/candidate-jobs"
import { closingInDays, isClosed, isNew } from "../../lib/job-facts"
import { backOf } from "../../lib/job-page"
import { type JobDetail } from "../../schemas/candidate-jobs.schema"
import { CompanyLogo } from "../job-parts"

export function JobHeader({ job }: { job: JobDetail }) {
  const { t } = useTranslation("candidateJobs")
  const locale = useLocale()
  const location = useLocation()
  const back = backOf(location.state)
  const facts = useJobFacts({ ...job, location: job.city ?? job.location })
  const company = companyOf(job)
  const closing = closingInDays(job)
  const link = new URL(
    href("/employee/jobs/:jobId", { jobId: job.id }),
    window.location.origin
  ).toString()

  return (
    <header className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        {back && (
          <BackLink to={back.to}>{t(`job.back.${back.label}`)}</BackLink>
        )}
        <span className="ms-auto">
          <CopyButton value={link} label={t("job.copyLink")} />
        </span>
      </div>

      <div className="flex items-start gap-4">
        <CompanyLogo job={job} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h1
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight text-balance text-brand-text outline-none"
          >
            {job.title ?? t("untitled")}
          </h1>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {company && (
              <span className="flex min-w-0 items-center gap-1.5 font-medium text-foreground">
                <Building2 aria-hidden="true" className="size-4 shrink-0" />
                {company}
              </span>
            )}
            {facts.location && (
              <span className="flex min-w-0 items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4 shrink-0" />
                {facts.location}
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
            {isNew(job) && <StatusBadge tone="success">{t("new")}</StatusBadge>}
            {isClosed(job) ? (
              <StatusBadge tone="neutral">{t("job.closed")}</StatusBadge>
            ) : (
              closing !== null && (
                <StatusBadge tone="warning">
                  {closing === 0
                    ? t("closesToday")
                    : t("closesIn", { count: closing })}
                </StatusBadge>
              )
            )}
            {job.created_at && (
              <time dateTime={job.created_at}>
                {t("job.posted", {
                  time: relativeTime(job.created_at, locale),
                })}
              </time>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
