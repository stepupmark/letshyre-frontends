import { useQuery } from "@tanstack/react-query"

import {
  DashboardPage,
  dashboardQueries,
  readDashboardParams,
} from "@/features/dashboard"
import { jobsQueries } from "@/features/jobs"
import { kycQueries } from "@/features/kyc"
import { prefetch } from "@/lib/query/query-client"
import { searchOf } from "@/lib/search-params"

import type { Route } from "./+types/dashboard._index"

export function clientLoader({ request }: Route.ClientLoaderArgs) {
  const { year, days } = readDashboardParams(searchOf(request))
  prefetch(dashboardQueries.revenueSummary())
  prefetch(dashboardQueries.monthlyRevenue(year))
  prefetch(dashboardQueries.activitySummary())
  prefetch(dashboardQueries.dailyActivity(Number(days) * 2))
  return null
}

export const meta: Route.MetaFunction = () => [
  { title: "Dashboard · LetsHyre Admin" },
]

export { RouteErrorBoundary as ErrorBoundary } from "@/components/feedback/route-error-boundary"

export default function Dashboard() {
  const kyc = useQuery(kycQueries.pendingCount())
  const jobs = useQuery(jobsQueries.pendingCount())

  return (
    <DashboardPage
      pending={{
        kyc: kyc.data,
        jobs: jobs.data,
        loading: kyc.isPending || jobs.isPending,
      }}
    />
  )
}

export { shouldRevalidate } from "@/lib/search-params"
