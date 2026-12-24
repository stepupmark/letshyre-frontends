import { useQuery } from "@tanstack/react-query"
import { Building2 } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { KpiStrip } from "@/components/kpi-strip"
import { fetchAllPages } from "@/lib/fetch-all-pages"
import { formatNumber } from "@/lib/format"
import { pageOf, useSearchState } from "@/lib/search-params"

import { employersService } from "../services/employers.service"
import { employersQueries } from "../queries/employers.queries"
import { columns } from "./employer-columns"

function Summary() {
  const summary = useQuery(employersQueries.summary())
  const data = summary.data

  return (
    <KpiStrip
      className="mb-6"
      loading={summary.isPending}
      error={data ? null : summary.error}
      onRetry={() => void summary.refetch()}
      items={[
        { label: "Employers", value: formatNumber(data?.total_employees) },
        {
          label: "Joined today",
          value: formatNumber(data?.today_registerations),
        },
        { label: "KYC verified", value: formatNumber(data?.verified_kycs) },
        {
          label: "KYC pending",
          value: formatNumber(data?.pending_kycs),
          href: "/dashboard/kyc",
        },
        {
          label: "KYC incomplete",
          value: formatNumber(data?.in_completed_kycs),
        },
      ]}
    />
  )
}

export function EmployersPage() {
  const [page, setPage] = useSearchState(pageOf)
  const employers = useQuery(employersQueries.list(page))

  return (
    <>
      <PageHeader
        title="Employers"
        description="Companies registered to hire on LetsHyre."
      />
      <Summary />
      <DataTable
        exportName="employers"
        exportPersonal
        exportRows={() => fetchAllPages((page) => employersService.list(page))}
        columns={columns}
        data={employers.data?.results}
        getRowId={(row) => row.id}
        page={page}
        pageCount={employers.data?.total_pages ?? 1}
        totalCount={employers.data?.count}
        onPageChange={(next) => {
          setPage({ page: next })
        }}
        isLoading={employers.isPending}
        error={employers.error}
        onRetry={() => void employers.refetch()}
        empty={
          <ListEmptyState
            noun="employers"
            icon={Building2}
            description="Employers appear here after they sign up."
          />
        }
      />
    </>
  )
}
