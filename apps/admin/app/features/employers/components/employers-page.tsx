import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { Building2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

import type { DataTableColumn } from "@/components/data-table/features"
import { DataTable } from "@/components/data-table/data-table"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { KpiStrip } from "@/components/kpi-strip"
import { CompanyAvatar, KycStatusBadge } from "@/components/kyc-status-badge"
import { fetchAllPages } from "@/lib/fetch-all-pages"
import { formatNumber } from "@/lib/format"
import { pageOf, useSearchState } from "@/lib/search-params"

import { employersService } from "../services/employers.service"
import { employersQueries } from "../queries/employers.queries"
import type { Employer } from "../schemas/employers.schema"

const columns: DataTableColumn<Employer>[] = [
  {
    id: "company",
    meta: {
      csv: (row) => ({
        Company: row.employer_kyc?.company_name,
        Industry: row.employer_kyc?.company_industry,
      }),
    },
    header: "Company",
    cell: ({ row }) => {
      const kyc = row.original.employer_kyc
      return (
        <div className="flex items-center gap-3">
          <CompanyAvatar
            name={kyc?.company_name ?? row.original.user_name}
            logo={kyc?.company_logo}
            className="size-8"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">
              {kyc?.company_name || "No company yet"}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {kyc?.company_industry}
            </span>
          </div>
        </div>
      )
    },
  },
  {
    id: "contact",
    meta: {
      csv: (row) => ({
        Contact: row.user_name,
        Email: row.email,
        Phone: row.phone_number,
      }),
    },
    header: "Contact",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span>{row.original.user_name || "—"}</span>
        <span className="text-xs text-muted-foreground">
          {[row.original.email, row.original.phone_number]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    ),
  },
  {
    id: "jobs",
    meta: {
      align: "end",
      priority: "low",
      csv: (row) => ({ Jobs: row.job_posts }),
    },
    header: "Jobs",
    cell: ({ row }) => formatNumber(row.original.job_posts),
  },
  {
    id: "kyc",
    meta: {
      csv: (row) => ({ KYC: row.employer_kyc?.kyc_status ?? "Not submitted" }),
    },
    header: "KYC",
    cell: ({ row }) => (
      <KycStatusBadge status={row.original.employer_kyc?.kyc_status} />
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Profile</span>,
    cell: ({ row }) => (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link to={`/dashboard/employers/${row.original.id}`} />}
      >
        View
      </Button>
    ),
  },
]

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
