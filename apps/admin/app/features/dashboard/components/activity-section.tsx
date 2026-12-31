import { useQuery } from "@tanstack/react-query"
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
import { KpiStrip } from "@/components/kpi-strip"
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
  const activity = daily.data
    ? splitActivity(daily.data.rows, daily.data.days / 2)
    : null
  const change = activity?.change ?? null

  return (
    <DashboardSection title="Candidate activity">
      <KpiStrip
        lead
        loading={loading}
        error={summary.error}
        onRetry={() => void summary.refetch()}
        items={[
          {
            label: "Active today",
            value: formatNumber(summary.data?.today_active),
          },
          {
            label: "This week",
            value: formatNumber(summary.data?.weekly_active),
          },
          {
            label: "This month",
            value: formatNumber(summary.data?.monthly_active),
          },
        ]}
      />
      <Card>
        <CardHeader>
          <CardTitle>Daily active candidates</CardTitle>
          <CardDescription>
            Over the last {days} days
            {change !== null && !daily.isPlaceholderData && (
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
                  <TabsTrigger key={range} value={range}>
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
            <Skeleton className="h-60 w-full" />
          ) : (
            <Suspense fallback={<Skeleton className="h-60 w-full" />}>
              <div
                aria-busy={daily.isPlaceholderData}
                className="aria-busy:opacity-50"
              >
                <ActivityChart data={activity.shown} />
              </div>
            </Suspense>
          )}
        </CardContent>
      </Card>
    </DashboardSection>
  )
}
