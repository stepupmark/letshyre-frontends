import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@workspace/ui/components/chart"

import {
  formatCompactCurrency,
  formatAmount,
  formatShortDate,
} from "@/lib/format"

const revenueConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
} satisfies ChartConfig

const activityConfig = {
  active_count: { label: "Active candidates", color: "var(--chart-1)" },
} satisfies ChartConfig

export function RevenueChart({
  data,
  onMonthClick,
}: {
  data: { month: string; revenue: number | null }[]
  onMonthClick?: (month: number) => void
}) {
  return (
    <ChartContainer config={revenueConfig} className="aspect-auto h-60 w-full">
      <BarChart data={data} margin={{ left: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickFormatter={(month: string) => month.slice(0, 3)}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) =>
                formatAmount(typeof value === "number" ? value : null)
              }
            />
          }
        />
        <Bar
          dataKey="revenue"
          fill="var(--color-revenue)"
          radius={4}
          className={onMonthClick ? "cursor-pointer" : undefined}
          onClick={(_, index) => onMonthClick?.(index)}
        />
      </BarChart>
    </ChartContainer>
  )
}

export function ActivityChart({
  data,
}: {
  data: { date: string; active_count: number | null }[]
}) {
  return (
    <ChartContainer config={activityConfig} className="aspect-auto h-60 w-full">
      <AreaChart data={data} margin={{ left: 8, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          minTickGap={24}
          tickFormatter={(date: string) => formatShortDate(date)}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={32}
          allowDecimals={false}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(date) =>
                typeof date === "string" ? formatShortDate(date) : date
              }
            />
          }
        />
        <Area
          dataKey="active_count"
          type="monotone"
          fill="var(--color-active_count)"
          fillOpacity={0.2}
          stroke="var(--color-active_count)"
        />
      </AreaChart>
    </ChartContainer>
  )
}
