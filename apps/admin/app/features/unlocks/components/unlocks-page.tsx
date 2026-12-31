import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { safeUrl } from "@workspace/api"
import { FileText, Unlock } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"

import type { DataTableColumn } from "@/components/data-table/features"
import { ActiveFilters } from "@/components/active-filters"
import { DataTable } from "@/components/data-table/data-table"
import { ExternalLink } from "@/components/external-link"
import { FilterBar, FilterField } from "@/components/filter-bar"
import { ErrorState } from "@/components/feedback/error-state"
import { DateRangeFilter } from "@/components/range-filter"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { SearchInput } from "@/components/search-input"
import { KpiStrip } from "@/components/kpi-strip"
import { StatusBadge } from "@/components/status-badge"
import { ExactTime } from "@/components/relative-time"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatDay, formatNumber, formatRange } from "@/lib/format"
import { useSearchState } from "@/lib/search-params"

import { unlocksQueries } from "../queries/unlocks.queries"
import type { UnlockedProfile } from "../schemas/unlocks.schema"
import { toUnlocksFilters, readUnlocksParams } from "../search-params"

function growthHint(value: number | null | undefined, period: string) {
  if (value === null || value === undefined) return undefined
  const sign = value > 0 ? "+" : ""
  return `${sign}${value}% vs ${period}`
}

function ScoreBadge({ score }: { score: number | string | null | undefined }) {
  const value = Number(score)
  if (score === null || score === undefined || Number.isNaN(value))
    return <span className="text-muted-foreground">—</span>
  const tone = value >= 80 ? "success" : value >= 60 ? "warning" : "danger"
  return <StatusBadge tone={tone}>{Math.round(value)}</StatusBadge>
}

const columns: DataTableColumn<UnlockedProfile>[] = [
  {
    id: "employer",
    header: "Employer",
    cell: ({ row }) => (
      <span className="font-medium max-lg:whitespace-normal">
        {row.original.employer ?? "—"}
      </span>
    ),
  },
  {
    id: "candidate",
    header: "Candidate",
    cell: ({ row }) => (
      <div className="flex flex-col">
        {row.original.candidate ? (
          <Link
            to={`/dashboard/candidates/${row.original.candidate}`}
            className="font-medium text-brand-text underline-offset-4 hover:underline"
          >
            {row.original.candidate_name || "Unknown"}
          </Link>
        ) : (
          <span className="font-medium">
            {row.original.candidate_name || "Unknown"}
          </span>
        )}
        <span className="text-xs text-muted-foreground max-lg:whitespace-normal">
          {[row.original.candidate_email, row.original.candidate_phone]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    ),
  },
  {
    id: "unlocked",
    header: "Unlocked",
    cell: ({ row }) => <ExactTime value={row.original.unlocked_date} />,
  },
  {
    id: "score",
    header: "AI score",
    cell: ({ row }) => <ScoreBadge score={row.original.ai_overall_score} />,
  },
  {
    id: "resume",
    meta: { align: "end" },
    header: () => <span className="sr-only">Resume</span>,
    cell: ({ row }) => (
      <Button
        variant="outline"
        size="sm"
        render={
          <ExternalLink
            href={safeUrl(row.original.candidate_resume)}
            fallback={
              <span className="text-xs text-muted-foreground">No resume</span>
            }
          />
        }
      >
        <FileText /> Resume
      </Button>
    ),
  },
]

function Overview() {
  const overview = useQuery(unlocksQueries.overview())

  if (overview.isError)
    return (
      <ErrorState
        error={overview.error}
        onRetry={() => void overview.refetch()}
        className="mb-6 rounded-xl border"
      />
    )

  const data = overview.data
  const engagement = data?.engagement
  const top = data?.top_performer?.top_employer
  const facts = [
    engagement?.unique_employers != null &&
      `${formatNumber(engagement.unique_employers)} employers`,
    engagement?.unique_candidates != null &&
      `${formatNumber(engagement.unique_candidates)} candidates`,
    engagement?.avg_ai_score != null &&
      `Average AI score ${engagement.avg_ai_score}`,
    top?.employer__user__name &&
      `Most unlocks: ${top.employer__user__name} (${formatNumber(top.total)})`,
  ].filter(Boolean)

  return (
    <div className="mb-6 space-y-2">
      <KpiStrip
        loading={overview.isPending}
        items={[
          {
            label: "This month",
            value: formatNumber(data?.summary.month_unlocks),
            hint: growthHint(data?.growth?.month_vs_last_month, "last month"),
          },
          {
            label: "This week",
            value: formatNumber(data?.summary.week_unlocks),
            hint: growthHint(data?.growth?.week_vs_last_week, "last week"),
          },
          {
            label: "Today",
            value: formatNumber(data?.summary.today_unlocks),
            hint: growthHint(data?.growth?.today_vs_yesterday, "yesterday"),
          },
          {
            label: "All time",
            value: formatNumber(data?.summary.total_unlocks),
          },
        ]}
      />
      {overview.isPending ? (
        <Skeleton className="h-5 w-96" />
      ) : (
        <p className="text-sm text-muted-foreground">{facts.join(" · ")}</p>
      )}
    </div>
  )
}

export function UnlocksPage() {
  const [params, setParams] = useSearchState(readUnlocksParams)
  const search = useDebouncedValue(params.q)
  const filters = toUnlocksFilters({ ...params, q: search })
  const profiles = useQuery(unlocksQueries.list(filters))
  const activeFilters = [
    ...(params.from || params.to
      ? [
          {
            label: `Unlocked: ${formatRange(formatDay(params.from), formatDay(params.to))}`,
            onRemove: () => {
              setParams({ from: null, to: null })
            },
          },
        ]
      : []),
  ]
  const hasFilters = Boolean(params.q) || activeFilters.length > 0

  return (
    <>
      <PageHeader
        title="Unlocks"
        description="Candidate profiles unlocked by employers."
      />
      <Overview />
      <DataTable
        filters={
          <FilterBar
            search={
              <SearchInput
                value={params.q}
                placeholder="Search candidates"
                onChange={(q) => {
                  setParams({ q }, { replace: true })
                }}
              />
            }
            activeCount={activeFilters.length}
          >
            <FilterField label="Unlocked">
              <DateRangeFilter
                from={params.from}
                to={params.to}
                onChange={(range) => {
                  setParams({ ...range })
                }}
              />
            </FilterField>
          </FilterBar>
        }
        activeFilters={
          <ActiveFilters
            filters={activeFilters}
            onClear={() => {
              setParams(null)
            }}
          />
        }
        columns={columns}
        query={profiles}
        page={params.page}
        onPageChange={(page, options) => {
          setParams({ page }, options)
        }}
        empty={
          <ListEmptyState
            noun="unlocked profiles"
            icon={Unlock}
            description="Profiles appear here when employers unlock candidates."
            filtered={hasFilters}
            onClearFilters={() => {
              setParams(null)
            }}
          />
        }
      />
    </>
  )
}
