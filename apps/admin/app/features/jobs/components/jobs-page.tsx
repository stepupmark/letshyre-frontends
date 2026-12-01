import { useQuery } from "@tanstack/react-query"
import { Rows3 } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { DateRangeFilter } from "@/components/date-range-filter"
import { FilterBar, FilterField } from "@/components/filter-bar"
import { FilterSelect } from "@/components/filter-select"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { SearchInput } from "@/components/search-input"
import { KpiStrip } from "@/components/kpi-strip"
import { fetchAllPages } from "@/lib/fetch-all-pages"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatNumber } from "@/lib/format"
import { useSearchState } from "@/lib/search-params"

import { jobsService } from "../services/jobs.service"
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

  const activeCount = [params.status, params.from || params.to].filter(
    Boolean
  ).length
  const hasFilters = Boolean(params.q) || activeCount > 0

  return (
    <>
      <PageHeader title="Jobs" description="Job posts from employers." />
      <Summary />

      <DataTable
        exportName="jobs"
        exportRows={() =>
          fetchAllPages((page) => jobsService.list({ ...filters, page }))
        }
        filters={
          <FilterBar
            search={
              <SearchInput
                value={params.q}
                placeholder="Search title or company"
                onChange={(value) => {
                  setParams({ q: value || null, page: null })
                }}
              />
            }
            activeCount={activeCount}
            canClear={hasFilters}
            onClear={() => {
              setParams(null)
            }}
          >
            <FilterField label="Status">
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
                  setParams({ status, page: null })
                }}
                className="w-full"
              />
            </FilterField>
            <FilterField label="Posted">
              <DateRangeFilter
                from={params.from}
                to={params.to}
                onChange={({ from, to }) => {
                  setParams({
                    from: from || null,
                    to: to || null,
                    page: null,
                  })
                }}
              />
            </FilterField>
          </FilterBar>
        }
        columns={columns}
        data={jobs.data?.results}
        getRowId={(row) => row.id}
        page={params.page}
        pageCount={jobs.data?.total_pages ?? 1}
        totalCount={jobs.data?.count}
        onPageChange={(page) => {
          setParams({ page })
        }}
        isLoading={jobs.isPending}
        error={jobs.error}
        onRetry={() => void jobs.refetch()}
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
