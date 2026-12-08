import { useTranslation } from "@workspace/i18n/react"
import { href, Navigate, useSearchParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { isRecordId } from "@/features/candidate"
import { Applications } from "@/features/candidate-jobs"
import { namespaces } from "@/lib/i18n"

export const handle = { crumb: "applications" } as const

export const clientMiddleware = [namespaces(["candidateJobs"])]

export default function ApplicationsPage() {
  const { t } = useTranslation("candidateJobs")
  const [params] = useSearchParams()
  // links shared before jobs had their own page
  const legacy = params.get("job")
  if (isRecordId(legacy))
    return (
      <Navigate
        replace
        to={href("/candidate/jobs/:jobId", { jobId: legacy })}
      />
    )
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("applications.title")}
        description={t("applications.lead")}
      />
      <Applications />
    </div>
  )
}
