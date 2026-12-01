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
import { formatCurrency, formatNumber, percentChange } from "@/lib/format"

import { dashboardQueries } from "../queries/dashboard.queries"
import { currentYear } from "../search-params"
import { monthRange, paymentsUrl, startOfWeek } from "../utils/periods"
import { RevenueChart } from "./lazy-charts"
import { DashboardSection } from "./section"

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
  const total = (rows: { revenue: number }[] | undefined) =>
    (rows ?? []).slice(0, months).reduce((sum, row) => sum + row.revenue, 0)
  const yearTotal = total(monthly.data)
  const change = previous.data
    ? percentChange(yearTotal, total(previous.data))
    : null

  return (
    <DashboardSection
      title="Revenue"
      description="Credit sales across the platform."
    >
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
            items={[
              {
                label: "Total revenue",
                value: formatCurrency(data?.total_revenue),
                hint: `${formatCurrency(data?.today_revenue)} today`,
                href: paymentsUrl(),
              },
              {
                label: "This week",
                value: formatCurrency(data?.weekly_revenue),
                href: paymentsUrl(startOfWeek(), today),
              },
              {
                label: "This month",
                value: formatCurrency(data?.monthly_revenue),
                href: paymentsUrl(
                  new Date(today.getFullYear(), today.getMonth(), 1),
                  today
                ),
              },
              {
                label: "Transactions",
                value: formatNumber(data?.total_transactions),
                href: "/dashboard/payments",
              },
              {
                label: "Average order",
                value: formatCurrency(data?.avg_order_value),
              },
              {
                label: "Credits sold",
                value: formatNumber(data?.total_credits_sold),
              },
            ]}
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Monthly revenue</CardTitle>
          <CardDescription>
            {monthly.data ? (
              <>
                {formatCurrency(yearTotal)} in {year}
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
            <Skeleton className="aspect-3/1 min-h-56 w-full" />
          ) : (
            <>
              <Suspense
                fallback={<Skeleton className="aspect-3/1 min-h-56 w-full" />}
              >
                <RevenueChart
                  data={monthly.data}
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
                  {monthly.data.map((row, month) => {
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
            </>
          )}
        </CardContent>
      </Card>
    </DashboardSection>
  )
}
