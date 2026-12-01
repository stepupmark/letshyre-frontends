import { Link } from "react-router"

import type { DataTableColumn } from "@/components/data-table/features"
import { RelativeTime } from "@/components/relative-time"
import { formatNumber } from "@/lib/format"

import type { Job } from "../schemas/jobs.schema"
import { JobStatusBadge } from "./job-badges"

export const columns: DataTableColumn<Job>[] = [
  {
    id: "job",
    meta: {
      csv: (row) => ({
        Title: row.title,
        Company: row.company_name,
        Employer: row.employer_name,
      }),
    },
    header: "Job",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Link
          to={`/dashboard/jobs/${row.original.id}`}
          className="font-medium underline-offset-4 hover:underline"
        >
          {row.original.title || "Untitled job"}
        </Link>
        <span className="text-xs text-muted-foreground">
          {[row.original.company_name, row.original.employer_name]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    ),
  },
  {
    id: "type",
    meta: {
      priority: "low",
      csv: (row) => ({
        "Employment type": row.employment_type,
        Industry: row.industry_type,
      }),
    },
    header: "Type",
    cell: ({ row }) => (
      <div className="flex flex-col text-xs">
        <span className="capitalize">
          {row.original.employment_type?.replace(/_/g, " ") || "—"}
        </span>
        <span className="text-muted-foreground">
          {row.original.industry_type}
        </span>
      </div>
    ),
  },
  {
    id: "applications",
    meta: {
      align: "end",
      csv: (row) => ({ Applicants: row.applications_count }),
    },
    header: "Applicants",
    cell: ({ row }) => formatNumber(row.original.applications_count),
  },
  {
    id: "status",
    meta: { csv: (row) => ({ Status: row.status }) },
    header: "Status",
    cell: ({ row }) => <JobStatusBadge status={row.original.status} />,
  },
  {
    id: "posted",
    meta: { priority: "low", csv: (row) => ({ Posted: row.created_at }) },
    header: "Posted",
    cell: ({ row }) => <RelativeTime value={row.original.created_at} />,
  },
]
