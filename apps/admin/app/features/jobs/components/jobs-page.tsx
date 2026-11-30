import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table"
import { Rows3 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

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
import { JobReview } from "./job-review"
import { columns } from "./job-columns"

function Summary() {
  const summary = useQuery(jobsQueries.summary())
  if (summary.isError) return null
  const data = summary.data

  return (
    <KpiStrip
      className="mb-6"
      loading={summary.isPending}
      items={[
        { label: "Job posts", value: formatNumber(data?.total_post_jobs) },
        { label: "Posted today", value: formatNumber(data?.today_job_posts) },
        {
          label: "Awaiting review",
          value: formatNumber(data?.pending_approvals),
          href: "?approval=pending",
        },
        {
          label: "Approved",
          value: formatNumber(data?.approved_jobs),
          href: "?approval=approved",
        },
        {
          label: "Rejected",
          value: formatNumber(data?.rejected_jobs),
          href: "?approval=rejected",
        },
      ]}
    />
  )
}

export function JobsPage() {
  const [params, setParams] = useSearchState(readJobsParams)
  const q = useDebouncedValue(params.q)
  const filters = toJobsFilters({ ...params, q })
  const jobs = useQuery(jobsQueries.list(filters))

  // selection belongs to the rows on screen, so it resets when filters or page change
  const selectionKey = JSON.stringify(filters)
  const [selection, setSelection] = useState<{
    key: string
    rows: RowSelectionState
  }>({
    key: selectionKey,
    rows: {},
  })
  const rowSelection = selection.key === selectionKey ? selection.rows : {}
  const onRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    setSelection((previous) => {
      const current = previous.key === selectionKey ? previous.rows : {}
      return {
        key: selectionKey,
        rows: typeof updater === "function" ? updater(current) : updater,
      }
    })
  }
  const selectedIds = (jobs.data?.results ?? [])
    .map((job) => job.id)
    .filter((id) => rowSelection[id])
  const clearSelection = () => {
    setSelection({ key: selectionKey, rows: {} })
  }

  const activeCount = [
    params.approval,
    params.status,
    params.from || params.to,
  ].filter(Boolean).length
  const hasFilters = Boolean(params.q) || activeCount > 0

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Review job posts before candidates can see them."
      />
      <Summary />

      <DataTable
        exportName="jobs"
        exportRows={() =>
          fetchAllPages((page) => jobsService.list({ ...filters, page }))
        }
        banner={
          selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/50 px-3 py-2">
              <span className="text-sm">
                {selectedIds.length} selected
                <Button variant="link" size="sm" onClick={clearSelection}>
                  Clear
                </Button>
              </span>
              <JobReview
                jobIds={selectedIds}
                size="sm"
                onDone={clearSelection}
              />
            </div>
          )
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
            <FilterField label="Review">
              <FilterSelect
                label="Review"
                allLabel="Any review"
                value={params.approval}
                options={[
                  { value: "pending", label: "Pending review" },
                  { value: "approved", label: "Approved" },
                  { value: "rejected", label: "Rejected" },
                ]}
                onChange={(approval) => {
                  setParams({ approval, page: null })
                }}
                className="w-full"
              />
            </FilterField>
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
        rowSelection={rowSelection}
        onRowSelectionChange={onRowSelectionChange}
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
