import type { DataTableColumn } from "@/components/data-table/features"
import { KycStatusBadge } from "@/components/kyc-status-badge"
import { ListLink } from "@/components/list-link"
import { RelativeTime } from "@/components/relative-time"
import { formatNumber } from "@/lib/format"

import type { EmployerRow } from "../schemas/employers.schema"

const profilePath = (id: string) => `/dashboard/employers/${id}`

export const columns: DataTableColumn<EmployerRow>[] = [
  {
    id: "company",
    header: "Company",
    cell: ({ row }) => (
      <ListLink
        to={profilePath(row.original.id)}
        className="font-medium text-brand-text underline-offset-4 hover:underline max-lg:whitespace-normal"
      >
        {row.original.company_name || "No company yet"}
      </ListLink>
    ),
  },
  {
    id: "contact",
    header: "Contact",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span>{row.original.name || "—"}</span>
        <span className="text-xs text-muted-foreground">
          {row.original.email}
        </span>
      </div>
    ),
  },
  {
    id: "jobs",
    meta: {
      align: "end",
      priority: "low",
    },
    header: "Jobs",
    cell: ({ row }) => (
      <div className="flex flex-col tabular-nums">
        <span>{formatNumber(row.original.total_jobs_posted)}</span>
        <span className="text-xs text-muted-foreground">
          {formatNumber(row.original.open_jobs_posted)} open
        </span>
      </div>
    ),
  },
  {
    id: "kyc",
    header: "KYC",
    cell: ({ row }) => <KycStatusBadge status={row.original.kyc_status} />,
  },
  {
    id: "joined",
    header: "Joined",
    cell: ({ row }) => <RelativeTime value={row.original.created_at} />,
  },
]
