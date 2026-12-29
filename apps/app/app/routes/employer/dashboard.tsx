import { useTranslation } from "@workspace/i18n/react"

import { PageHeader } from "@/components/page-header"
import { EmployerDashboard } from "@/features/employer-dashboard"
import { RecentJobs, useClosingJobs } from "@/features/employer-jobs"
import { namespaces } from "@/lib/i18n"

export const handle = { crumb: "dashboard" } as const

export const clientMiddleware = [namespaces(["dashboard", "jobs"])]

export default function EmployerDashboardPage() {
  const { t } = useTranslation(["dashboard", "common"])
  const closing = useClosingJobs()

  return (
    <div className="flex flex-col gap-8">
      <title>{`${t("title")} · ${t("common:appName")}`}</title>
      <PageHeader title={t("title")} description={t("lead")} />
      <EmployerDashboard recent={<RecentJobs />} closing={closing} />
    </div>
  )
}
