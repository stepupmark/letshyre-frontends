import { Button } from "@workspace/ui/components/button"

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
    meta: { csv: (row) => ({ Company: row.company_name }) },
    header: "Company",
    cell: ({ row }) => (
      <ListLink
        to={profilePath(row.original.id)}
        className="font-medium text-brand-text underline-offset-4 hover:underline"
      >
        {row.original.company_name || "No company yet"}
      </ListLink>
    ),
  },
  {
    id: "contact",
    meta: { csv: (row) => ({ Contact: row.name, Email: row.email }) },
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
      csv: (row) => ({
        "Jobs posted": row.total_jobs_posted,
        "Open jobs": row.open_jobs_posted,
      }),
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
    meta: { csv: (row) => ({ KYC: row.kyc_status ?? "Not submitted" }) },
    header: "KYC",
    cell: ({ row }) => <KycStatusBadge status={row.original.kyc_status} />,
  },
  {
    id: "joined",
    meta: { csv: (row) => ({ Joined: row.created_at }) },
    header: "Joined",
    cell: ({ row }) => <RelativeTime value={row.original.created_at} />,
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Profile</span>,
    cell: ({ row }) => (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<ListLink to={profilePath(row.original.id)} />}
      >
        View
      </Button>
    ),
  },
]
