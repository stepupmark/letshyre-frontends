import { useQuery } from "@tanstack/react-query"
import { CalendarCheck, CalendarDays, CalendarRange } from "lucide-react"
import { Suspense } from "react"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

import { ErrorState } from "@/components/feedback/error-state"
import { StatCard } from "@/components/stat-card"
import { Trend } from "@/components/trend"
import { formatNumber } from "@/lib/format"

import { dashboardQueries } from "../queries/dashboard.queries"
import {
  ACTIVITY_RANGES,
  type ActivityRange,
} from "../schemas/dashboard.schema"
import { splitActivity } from "../utils/activity"
import { ActivityChart } from "./lazy-charts"
import { DashboardSection } from "./section"

export function ActivitySection({
  days,
  onDaysChange,
}: {
  days: ActivityRange
  onDaysChange: (days: ActivityRange) => void
}) {
  const summary = useQuery(dashboardQueries.activitySummary())
  const range = Number(days)
  // twice the range: the chart shows the latest half, the trend compares it with the first
  const daily = useQuery(dashboardQueries.dailyActivity(range * 2))
  const loading = summary.isPending
  const activity = daily.data ? splitActivity(daily.data, range) : null
  const change = activity?.change ?? null

  return (
    <DashboardSection
      title="Candidate activity"
      description="Candidates who used the platform."
    >
      {!summary.isError && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Active today"
            icon={CalendarCheck}
            loading={loading}
            value={formatNumber(summary.data?.today_active)}
            href="/dashboard/candidates"
          />
          <StatCard
            label="This week"
            icon={CalendarDays}
            loading={loading}
            value={formatNumber(summary.data?.weekly_active)}
            href="/dashboard/candidates"
          />
          <StatCard
            label="This month"
            icon={CalendarRange}
            loading={loading}
            value={formatNumber(summary.data?.monthly_active)}
            href="/dashboard/candidates"
          />
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Daily active candidates</CardTitle>
          <CardDescription>
            Over the last {days} days
            {change !== null && (
              <>
                {" · "}
                <Trend change={change} label={`on the previous ${days} days`} />
              </>
            )}
          </CardDescription>
          <CardAction>
            <Tabs
              value={days}
              onValueChange={(value) => {
                onDaysChange(value as ActivityRange)
              }}
            >
              <TabsList>
                {ACTIVITY_RANGES.map((range) => (
                  <TabsTrigger
                    key={range}
                    value={range}
                    className="data-active:text-brand-text dark:data-active:text-brand-text"
                  >
                    {range}d
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardAction>
        </CardHeader>
        <CardContent>
          {daily.isError ? (
            <ErrorState
              error={daily.error}
              onRetry={() => void daily.refetch()}
            />
          ) : !activity ? (
            <Skeleton className="aspect-3/1 w-full" />
          ) : (
            <Suspense fallback={<Skeleton className="aspect-3/1 w-full" />}>
              <ActivityChart data={activity.shown} />
            </Suspense>
          )}
        </CardContent>
      </Card>
    </DashboardSection>
  )
}
