import { useQuery } from "@tanstack/react-query"
import { Rows3 } from "lucide-react"

import { ActiveFilters } from "@/components/active-filters"
import { DataTable } from "@/components/data-table/data-table"
import { FilterBar, FilterField } from "@/components/filter-bar"
import { FilterSelect } from "@/components/filter-select"
import { DateRangeFilter } from "@/components/range-filter"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { SearchInput } from "@/components/search-input"
import { KpiStrip } from "@/components/kpi-strip"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatDay, formatNumber, formatRange } from "@/lib/format"
import { useSearchState } from "@/lib/search-params"

import { jobsQueries } from "../queries/jobs.queries"
import { readJobsParams, toJobsFilters } from "../search-params"
import { columns } from "./job-columns"

function Summary() {
  const summary = useQuery(jobsQueries.summary())
  const data = summary.data

  return (
    <KpiStrip
      className="mb-6 max-w-2xl"
      loading={summary.isPending}
      error={data ? null : summary.error}
      onRetry={() => void summary.refetch()}
      items={[
        { label: "Job posts", value: formatNumber(data?.total_post_jobs) },
        { label: "Posted today", value: formatNumber(data?.today_job_posts) },
      ]}
    />
  )
}

export function JobsPage() {
  const [params, setParams] = useSearchState(readJobsParams)
  const q = useDebouncedValue(params.q)
  const filters = toJobsFilters({ ...params, q })
  const jobs = useQuery(jobsQueries.list(filters))

  const activeFilters = [
    ...(params.from || params.to
      ? [
          {
            label: `Posted: ${formatRange(formatDay(params.from), formatDay(params.to))}`,
            onRemove: () => {
              setParams({ from: null, to: null })
            },
          },
        ]
      : []),
  ]
  const hasFilters =
    Boolean(params.q || params.status) || activeFilters.length > 0

  return (
    <>
      <PageHeader title="Jobs" description="Job posts from employers." />
      <Summary />

      <DataTable
        filters={
          <FilterBar
            search={
              <>
                <SearchInput
                  value={params.q}
                  placeholder="Search title or company"
                  onChange={(q) => {
                    setParams({ q }, { replace: true })
                  }}
                />
                <FilterSelect
                  label="Status"
                  allLabel="Any status"
                  value={params.status}
                  options={[
                    { value: "open", label: "Open" },
                    { value: "paused", label: "Paused" },
                    { value: "closed", label: "Closed" },
                  ]}
                  onChange={(status) => {
                    setParams({ status })
                  }}
                />
              </>
            }
            activeCount={activeFilters.length}
          >
            <FilterField label="Posted">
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
        query={jobs}
        getRowId={(row) => row.id}
        page={params.page}
        onPageChange={(page, options) => {
          setParams({ page }, options)
        }}
        empty={
          <ListEmptyState
            noun="jobs"
            icon={Rows3}
            description="Jobs appear here when employers post them."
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
