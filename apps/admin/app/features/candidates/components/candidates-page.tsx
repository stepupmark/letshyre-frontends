import { useQuery } from "@tanstack/react-query"
import { Users } from "lucide-react"

import { ActiveFilters } from "@/components/active-filters"
import { DataTable } from "@/components/data-table/data-table"
import { FilterBar, FilterField } from "@/components/filter-bar"
import { FilterSelect } from "@/components/filter-select"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { SearchInput } from "@/components/search-input"
import { KpiStrip } from "@/components/kpi-strip"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatNumber } from "@/lib/format"
import { useSearchState } from "@/lib/search-params"

import { candidatesQueries } from "../queries/candidates.queries"
import { GENDERS } from "../schemas/candidates.schema"
import { readCandidatesParams, toCandidateFilters } from "../search-params"
import { columns } from "./candidate-columns"
import { IndustryFilter } from "./industry-filter"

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
  const activeFilters = [
    { key: "gender", label: "Gender", value: params.gender },
    { key: "industry", label: "Industry", value: params.industry },
    { key: "profile", label: "Profile", value: params.profile },
  ]
    .filter(({ value }) => value)
    .map(({ key, label, value }) => ({
      label: `${label}: ${value}`,
      onRemove: () => {
        setParams({ [key]: null })
      },
    }))
  const hasFilters = Boolean(params.q) || activeFilters.length > 0

  return (
    <>
      <PageHeader
        title="Candidates"
        description="Job seekers registered on LetsHyre."
      />
      <Summary />

      <DataTable
        filters={
          <FilterBar
            search={
              <SearchInput
                value={params.q}
                placeholder="Search name, email or phone"
                onChange={(q) => {
                  setParams({ q }, { replace: true })
                }}
              />
            }
            activeCount={activeFilters.length}
          >
            <FilterField label="Gender">
              <FilterSelect
                label="Gender"
                allLabel="All genders"
                value={params.gender}
                options={GENDERS}
                onChange={(gender) => {
                  setParams({ gender })
                }}
                className="w-full"
              />
            </FilterField>
            <FilterField label="Industry">
              <IndustryFilter
                value={params.industry}
                onChange={(industry) => {
                  setParams({ industry })
                }}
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
                  setParams({ profile })
                }}
                className="w-full"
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
        query={candidates}
        getRowId={(row) => row.id}
        page={params.page}
        onPageChange={(page, options) => {
          setParams({ page }, options)
        }}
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
