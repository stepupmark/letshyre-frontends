import { Link, useNavigate } from "react-router"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ErrorState } from "@/components/feedback/error-state"
import { KpiStrip } from "@/components/kpi-strip"
import { Trend } from "@/components/trend"
import { formatAmount, formatNumber, percentChange } from "@/lib/format"

import { dashboardQueries } from "../queries/dashboard.queries"
import type { RevenueSummary } from "../schemas/dashboard.schema"
import { currentYear } from "../search-params"
import { monthRange, paymentsUrl, startOfWeek } from "../utils/periods"
import { total } from "../utils/total"
import { RevenueChart } from "./lazy-charts"
import { DashboardSection } from "./section"

function AllTime({
  summary,
  loading,
}: {
  summary: RevenueSummary | undefined
  loading: boolean
}) {
  const figures = [
    { label: "Revenue", value: formatAmount(summary?.total_revenue) },
    { label: "Transactions", value: formatNumber(summary?.total_transactions) },
    { label: "Average order", value: formatAmount(summary?.avg_order_value) },
    { label: "Credits sold", value: formatNumber(summary?.total_credits_sold) },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>All time</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="divide-y text-sm">
          {figures.map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-3 first:pt-0"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">
                {loading ? <Skeleton className="h-5 w-20" /> : value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

export function RevenueSection({
  year,
  onYearChange,
}: {
  year: number
  onYearChange: (year: number) => void
}) {
  const navigate = useNavigate()
  const summary = useQuery(dashboardQueries.revenueSummary())
  const monthly = useQuery(dashboardQueries.monthlyRevenue(year))
  const previous = useQuery(dashboardQueries.monthlyRevenue(year - 1))
  const data = summary.data
  const loading = summary.isPending
  const years = Array.from({ length: 5 }, (_, index) => currentYear() - index)
  const today = new Date()

  // the current year is compared with the same months of last year, not all of it
  const months = year === today.getFullYear() ? today.getMonth() + 1 : 12
  const isAhead = (ofYear: number, month: number) =>
    new Date(ofYear, month, 1) > today
  const revenueOf = (rows: { revenue: number | null }[]) =>
    total(rows.slice(0, months).map((row) => row.revenue))
  // until the picked year loads, the query still holds the year shown before
  const yearTotal =
    monthly.data?.year === year ? revenueOf(monthly.data.rows) : null
  const change =
    previous.data?.year === year - 1
      ? percentChange(yearTotal, revenueOf(previous.data.rows))
      : null

  return (
    <DashboardSection title="Revenue">
      {summary.isError ? (
        <ErrorState
          error={summary.error}
          onRetry={() => void summary.refetch()}
          className="rounded-xl border"
        />
      ) : (
        <div data-plain-ink>
          <KpiStrip
            loading={loading}
            lead
            items={[
              {
                label: "This month",
                value: formatAmount(data?.monthly_revenue),
                href: paymentsUrl(
                  new Date(today.getFullYear(), today.getMonth(), 1),
                  today
                ),
              },
              {
                label: "This week",
                value: formatAmount(data?.weekly_revenue),
                href: paymentsUrl(startOfWeek(), today),
              },
              {
                label: "Today",
                value: formatAmount(data?.today_revenue),
                href: paymentsUrl(today, today),
              },
            ]}
          />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className={summary.isError ? "lg:col-span-3" : "lg:col-span-2"}>
          <CardHeader>
            <CardTitle>Monthly revenue</CardTitle>
            <CardDescription>
              {monthly.isPlaceholderData ? (
                <Skeleton className="h-5 w-56" />
              ) : yearTotal !== null ? (
                <>
                  {formatAmount(yearTotal)} in {year}
                  {year === today.getFullYear() && " so far"}
                  {change !== null && (
                    <>
                      {" · "}
                      <Trend
                        change={change}
                        label={
                          year === today.getFullYear()
                            ? `on the same months of ${year - 1}`
                            : `on ${year - 1}`
                        }
                      />
                    </>
                  )}
                </>
              ) : (
                `Revenue for each month of ${year}.`
              )}
            </CardDescription>
            <CardAction>
              <Select
                value={String(year)}
                onValueChange={(value) => {
                  onYearChange(Number(value))
                }}
              >
                <SelectTrigger aria-label="Year" className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((option) => (
                    <SelectItem key={option} value={String(option)}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardAction>
          </CardHeader>
          <CardContent>
            {monthly.isError ? (
              <ErrorState
                error={monthly.error}
                onRetry={() => void monthly.refetch()}
              />
            ) : !monthly.data ? (
              <Skeleton className="h-60 w-full" />
            ) : (
              <div
                aria-busy={monthly.isPlaceholderData}
                className="aria-busy:pointer-events-none aria-busy:opacity-50"
              >
                <Suspense fallback={<Skeleton className="h-60 w-full" />}>
                  <RevenueChart
                    data={monthly.data.rows.map((row, month) =>
                      isAhead(monthly.data.year, month)
                        ? { ...row, revenue: null }
                        : row
                    )}
                    onMonthClick={(month) => {
                      const { from, to } = monthRange(year, month)
                      void navigate(paymentsUrl(from, to))
                    }}
                  />
                </Suspense>
                <nav
                  aria-label={`Payments by month in ${year}`}
                  className="sr-only focus-within:not-sr-only focus-within:mt-4"
                >
                  <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                    {monthly.data.rows.map((row, month) => {
                      if (isAhead(year, month)) return null
                      const { from, to } = monthRange(year, month)
                      return (
                        <li key={row.month}>
                          <Link
                            to={paymentsUrl(from, to)}
                            className="text-brand-text underline-offset-4 hover:underline"
                          >
                            {row.month.slice(0, 3)}
                            <span className="sr-only"> {year}</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
              </div>
            )}
          </CardContent>
        </Card>
        {!summary.isError && <AllTime summary={data} loading={loading} />}
      </div>
    </DashboardSection>
  )
}
