import { useQuery } from "@tanstack/react-query"
import { BadgeCheck } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

import type { DataTableColumn } from "@/components/data-table/features"
import { DataTable } from "@/components/data-table/data-table"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { ListLink } from "@/components/list-link"
import { PageHeader } from "@/components/page-header"
import {
  KYC_STATUSES,
  type CompanyKyc,
  type KycStatus,
} from "@/lib/company-kyc"
import { formatDate, waitingText } from "@/lib/format"
import { useSearchState } from "@/lib/search-params"
import { CompanyAvatar, KycStatusBadge } from "@/components/kyc-status-badge"

import { kycQueries } from "../queries/kyc.queries"
import { readKycParams } from "../search-params"

function Submitted({ kyc }: { kyc: CompanyKyc }) {
  const waiting =
    kyc.kyc_status === "Pending" ? waitingText(kyc.created_at) : null

  return (
    <div className="flex flex-col whitespace-nowrap">
      <span>{formatDate(kyc.created_at)}</span>
      {waiting && (
        <span className="text-xs text-muted-foreground">{waiting}</span>
      )}
    </div>
  )
}

const columns: DataTableColumn<CompanyKyc>[] = [
  {
    id: "company",
    header: "Company",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <CompanyAvatar
          name={row.original.company_name}
          logo={row.original.company_logo}
          className="size-8"
        />
        <div className="flex min-w-0 flex-col">
          <ListLink
            to={`/dashboard/kyc/${row.original.id}`}
            className="truncate font-medium text-brand-text underline-offset-4 hover:underline"
          >
            {row.original.company_name || "Unnamed company"}
          </ListLink>
          <span className="truncate text-xs text-muted-foreground">
            {row.original.official_email}
          </span>
        </div>
      </div>
    ),
  },
  {
    id: "industry",
    header: "Industry",
    cell: ({ row }) => row.original.company_industry || "—",
  },
  {
    id: "submitted",
    header: "Submitted",
    cell: ({ row }) => <Submitted kyc={row.original} />,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <KycStatusBadge status={row.original.kyc_status} />,
  },
  {
    id: "actions",
    meta: { align: "end" },
    header: () => <span className="sr-only">Review</span>,
    cell: ({ row }) => (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<ListLink to={`/dashboard/kyc/${row.original.id}`} />}
      >
        Review
      </Button>
    ),
  },
]

export function KycListPage() {
  const [{ status, page }, setParams] = useSearchState(readKycParams)
  const kyc = useQuery(kycQueries.list(page, status))

  return (
    <>
      <PageHeader
        title="KYC requests"
        description="Review the company documents employers submit before they can hire."
      />
      <DataTable
        filters={
          <Tabs
            value={status}
            onValueChange={(value) => {
              setParams({ status: value as KycStatus })
            }}
          >
            <TabsList>
              {KYC_STATUSES.map((value) => (
                <TabsTrigger key={value} value={value}>
                  {value}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
        columns={columns}
        query={kyc}
        getRowId={(row) => row.id}
        page={page}
        onPageChange={(next, options) => {
          setParams({ page: next }, options)
        }}
        empty={
          <ListEmptyState
            noun={`${status.toLowerCase()} requests`}
            icon={BadgeCheck}
            description={
              status === "Pending"
                ? "You're all caught up."
                : `${status} requests show up here.`
            }
          />
        }
      />
    </>
  )
}
