import { useQuery } from "@tanstack/react-query"
import { History } from "lucide-react"
import { Input } from "@workspace/ui/components/input"

import { DataTable } from "@/components/data-table/data-table"
import { DateRangeFilter } from "@/components/date-range-filter"
import { FilterBar, FilterField } from "@/components/filter-bar"
import { FilterSelect } from "@/components/filter-select"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { KpiStrip } from "@/components/kpi-strip"
import { PageHeader } from "@/components/page-header"
import { SearchInput } from "@/components/search-input"
import { fetchAllPages } from "@/lib/fetch-all-pages"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatNumber } from "@/lib/format"
import { useSearchState } from "@/lib/search-params"

import { paymentsService } from "../services/payments.service"
import { paymentsQueries } from "../queries/payments.queries"
import { PAYMENT_STATUSES } from "../schemas/payments.schema"
import { readPaymentsParams, toPaymentFilters } from "../search-params"
import { columns } from "./payment-columns"

type ParamsUpdate = Partial<
  Record<keyof ReturnType<typeof readPaymentsParams>, string | null>
>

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

  const activeCount = [
    params.status,
    params.company,
    params.min || params.max,
    params.from || params.to,
  ].filter(Boolean).length
  const hasFilters = Boolean(params.q) || activeCount > 0

  const clearFilters = () => {
    setParams(null)
  }

  const update = (next: ParamsUpdate) => {
    setParams({ ...next, page: null })
  }

  return (
    <>
      <PageHeader
        title="Payments"
        description="Every credit purchase made by employers."
      />
      <Summary />

      <DataTable
        exportName="payments"
        exportRows={() =>
          fetchAllPages((page) => paymentsService.list({ ...filters, page }))
        }
        filters={
          <FilterBar
            search={
              <SearchInput
                value={params.q}
                placeholder="Search order ID or keyword"
                onChange={(value) => {
                  update({ q: value || null })
                }}
              />
            }
            activeCount={activeCount}
            canClear={hasFilters}
            onClear={clearFilters}
          >
            <FilterField label="Status">
              <FilterSelect
                label="Status"
                allLabel="All statuses"
                value={params.status}
                options={PAYMENT_STATUSES}
                onChange={(status) => {
                  update({ status })
                }}
                className="w-full"
              />
            </FilterField>
            <FilterField label="Company">
              <Input
                aria-label="Company"
                value={params.company}
                onChange={(event) => {
                  update({ company: event.target.value || null })
                }}
              />
            </FilterField>
            <FilterField label="Amount (₹)">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  placeholder="Min"
                  aria-label="Minimum amount"
                  value={params.min}
                  onChange={(event) => {
                    update({ min: event.target.value || null })
                  }}
                />
                <span className="shrink-0 text-sm text-muted-foreground">
                  to
                </span>
                <Input
                  type="number"
                  min={0}
                  placeholder="Max"
                  aria-label="Maximum amount"
                  value={params.max}
                  onChange={(event) => {
                    update({ max: event.target.value || null })
                  }}
                />
              </div>
            </FilterField>
            <FilterField label="Date">
              <DateRangeFilter
                from={params.from}
                to={params.to}
                onChange={({ from, to }) => {
                  update({ from: from || null, to: to || null })
                }}
              />
            </FilterField>
          </FilterBar>
        }
        columns={columns}
        data={payments.data?.results}
        getRowId={(row) => row.id}
        page={params.page}
        pageCount={payments.data?.total_pages ?? 1}
        totalCount={payments.data?.count}
        onPageChange={(page) => {
          setParams({ page })
        }}
        isLoading={payments.isPending}
        error={payments.error}
        onRetry={() => void payments.refetch()}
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
