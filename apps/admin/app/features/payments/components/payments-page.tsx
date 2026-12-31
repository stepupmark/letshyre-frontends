import { useQuery } from "@tanstack/react-query"
import { History } from "lucide-react"
import { Input } from "@workspace/ui/components/input"

import { ActiveFilters } from "@/components/active-filters"
import { DataTable } from "@/components/data-table/data-table"
import { FilterBar, FilterField } from "@/components/filter-bar"
import { FilterSelect } from "@/components/filter-select"
import { AmountRangeFilter, DateRangeFilter } from "@/components/range-filter"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { KpiStrip } from "@/components/kpi-strip"
import { PageHeader } from "@/components/page-header"
import { SearchInput } from "@/components/search-input"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  formatAmount,
  formatDay,
  formatNumber,
  formatRange,
} from "@/lib/format"
import { useSearchState } from "@/lib/search-params"

import { paymentsQueries } from "../queries/payments.queries"
import { PAYMENT_STATUSES } from "../schemas/payments.schema"
import { readPaymentsParams, toPaymentFilters } from "../search-params"
import { columns } from "./payment-columns"

function Summary() {
  const summary = useQuery(paymentsQueries.summary())
  const data = summary.data

  return (
    <KpiStrip
      className="mb-6"
      loading={summary.isPending}
      error={data ? null : summary.error}
      onRetry={() => void summary.refetch()}
      items={[
        { label: "Payments", value: formatNumber(data?.total_payments) },
        {
          label: "Successful",
          value: formatNumber(data?.success_payments),
          href: "?status=Success",
        },
        {
          label: "Pending",
          value: formatNumber(data?.pending_payments),
          href: "?status=Pending",
        },
        {
          label: "Failed",
          value: formatNumber(data?.failed_payments),
          href: "?status=Failed",
        },
        {
          label: "Repeat customers",
          value: formatNumber(data?.repeated_customers),
        },
      ]}
    />
  )
}

export function PaymentsPage() {
  const [params, setParams] = useSearchState(readPaymentsParams)
  const q = useDebouncedValue(params.q)
  const company = useDebouncedValue(params.company)
  const min = useDebouncedValue(params.min)
  const max = useDebouncedValue(params.max)
  const filters = toPaymentFilters({ ...params, q, company, min, max })
  const payments = useQuery(paymentsQueries.list(filters))

  const clearFilters = () => {
    setParams(null)
  }

  const activeFilters = [
    ...(params.company
      ? [
          {
            label: `Company: ${params.company}`,
            onRemove: () => {
              setParams({ company: null })
            },
          },
        ]
      : []),
    ...(params.min || params.max
      ? [
          {
            label: `Amount: ${formatRange(
              params.min && formatAmount(params.min),
              params.max && formatAmount(params.max)
            )}`,
            onRemove: () => {
              setParams({ min: null, max: null })
            },
          },
        ]
      : []),
    ...(params.from || params.to
      ? [
          {
            label: `Date: ${formatRange(formatDay(params.from), formatDay(params.to))}`,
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
      <PageHeader
        title="Payments"
        description="Every credit purchase made by employers."
      />
      <Summary />

      <DataTable
        filters={
          <FilterBar
            search={
              <>
                <SearchInput
                  value={params.q}
                  placeholder="Search order ID or keyword"
                  onChange={(q) => {
                    setParams({ q }, { replace: true })
                  }}
                />
                <FilterSelect
                  label="Status"
                  allLabel="All statuses"
                  value={params.status}
                  options={PAYMENT_STATUSES}
                  onChange={(status) => {
                    setParams({ status })
                  }}
                />
              </>
            }
            activeCount={activeFilters.length}
          >
            <FilterField label="Company">
              <Input
                aria-label="Company"
                value={params.company}
                onChange={(event) => {
                  setParams({ company: event.target.value }, { replace: true })
                }}
              />
            </FilterField>
            <FilterField label="Amount (₹)">
              <AmountRangeFilter
                from={params.min}
                to={params.max}
                onChange={({ from, to }) => {
                  setParams({ min: from, max: to }, { replace: true })
                }}
              />
            </FilterField>
            <FilterField label="Date">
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
          <ActiveFilters filters={activeFilters} onClear={clearFilters} />
        }
        columns={columns}
        query={payments}
        getRowId={(row) => row.id}
        page={params.page}
        onPageChange={(page, options) => {
          setParams({ page }, options)
        }}
        empty={
          <ListEmptyState
            noun="payments"
            icon={History}
            description="Payments appear here once employers buy credits."
            filtered={hasFilters}
            onClearFilters={clearFilters}
          />
        }
      />
    </>
  )
}
