import { useQuery } from "@tanstack/react-query"
import { Users } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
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

import { candidatesService } from "../services/candidates.service"
import { candidatesQueries } from "../queries/candidates.queries"
import { GENDERS, INDUSTRIES } from "../schemas/candidates.schema"
import { readCandidatesParams, toCandidateFilters } from "../search-params"
import { columns } from "./candidate-columns"

function Summary() {
  const summary = useQuery(candidatesQueries.summary())
  const data = summary.data

  return (
    <KpiStrip
      className="mb-6"
      loading={summary.isPending}
      error={data ? null : summary.error}
      onRetry={() => void summary.refetch()}
      items={[
        { label: "Candidates", value: formatNumber(data?.total_candidates) },
        {
          label: "Joined today",
          value: formatNumber(data?.today_registrations),
        },
        {
          label: "Complete profiles",
          value: formatNumber(data?.completed_profiles),
          href: "?profile=complete",
        },
        {
          label: "Incomplete profiles",
          value: formatNumber(data?.in_completed_profiles),
          href: "?profile=incomplete",
        },
      ]}
    />
  )
}

export function CandidatesPage() {
  const [params, setParams] = useSearchState(readCandidatesParams)
  const q = useDebouncedValue(params.q)
  const filters = toCandidateFilters({ ...params, q })
  const candidates = useQuery(candidatesQueries.list(filters))
  const activeCount = [params.gender, params.industry, params.profile].filter(
    Boolean
  ).length
  const hasFilters = Boolean(params.q) || activeCount > 0

  return (
    <>
      <PageHeader
        title="Candidates"
        description="Job seekers registered on LetsHyre."
      />
      <Summary />

      <DataTable
        exportName="candidates"
        exportPersonal
        exportRows={() =>
          fetchAllPages((page) => candidatesService.list({ ...filters, page }))
        }
        filters={
          <FilterBar
            search={
              <SearchInput
                value={params.q}
                placeholder="Search name, email or phone"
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
            <FilterField label="Gender">
              <FilterSelect
                label="Gender"
                allLabel="All genders"
                value={params.gender}
                options={GENDERS}
                onChange={(gender) => {
                  setParams({ gender, page: null })
                }}
                className="w-full"
              />
            </FilterField>
            <FilterField label="Industry">
              <FilterSelect
                label="Industry"
                allLabel="All industries"
                value={params.industry}
                options={INDUSTRIES}
                onChange={(industry) => {
                  setParams({ industry, page: null })
                }}
                className="w-full"
              />
            </FilterField>
            <FilterField label="Profile">
              <FilterSelect
                label="Profile"
                allLabel="Any profile"
                value={params.profile}
                options={[
                  { value: "complete", label: "Complete" },
                  { value: "incomplete", label: "Incomplete" },
                ]}
                onChange={(profile) => {
                  setParams({ profile, page: null })
                }}
                className="w-full"
              />
            </FilterField>
          </FilterBar>
        }
        columns={columns}
        data={candidates.data?.results}
        getRowId={(row) => row.id}
        page={params.page}
        pageCount={candidates.data?.total_pages ?? 1}
        totalCount={candidates.data?.count}
        onPageChange={(page) => {
          setParams({ page })
        }}
        isLoading={candidates.isPending}
        error={candidates.error}
        onRetry={() => void candidates.refetch()}
        empty={
          <ListEmptyState
            noun="candidates"
            icon={Users}
            description="Candidates appear here after they sign up."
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
