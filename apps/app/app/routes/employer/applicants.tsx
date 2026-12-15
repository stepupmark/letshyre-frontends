import { useTranslation } from "@workspace/i18n/react"
import { useQuery } from "@tanstack/react-query"
import { href } from "react-router"

import { BackLink } from "@/components/back-link"
import { EmptyState } from "@/components/empty-state"
import { isJobId, JobApplicants, jobQuery } from "@/features/employer-jobs"
import { namespaces } from "@/lib/i18n"

import type { Route } from "./+types/applicants"

export const handle = { crumb: "jobs" } as const

export const clientMiddleware = [namespaces(["jobs"])]

export default function ApplicantsPage({ params }: Route.ComponentProps) {
  const { t } = useTranslation(["jobs", "common"])
  const { jobId } = params
  const valid = isJobId(jobId)
  const job = useQuery({ ...jobQuery(jobId), enabled: valid })

  if (!valid)
    return (
      <EmptyState
        title={t("detail.notFoundTitle")}
        description={t("detail.notFoundBody")}
      />
    )

  return (
    <div className="flex flex-col gap-3">
      <title>{`${t("applicants.title")} · ${job.data?.title ?? ""} · ${t("common:appName")}`}</title>
      <BackLink to={href("/employer/jobs/:jobId", { jobId })}>
        {job.data?.title ?? t("detail.back")}
      </BackLink>
      <JobApplicants jobId={jobId} />
    </div>
  )
}
