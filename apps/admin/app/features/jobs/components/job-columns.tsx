import type { DataTableColumn } from "@/components/data-table/features"
import { ListLink } from "@/components/list-link"
import { RelativeTime } from "@/components/relative-time"
import { formatNumber } from "@/lib/format"

import type { Job } from "../schemas/jobs.schema"
import { CodeLabel, JobStatusBadge } from "./job-badges"

export const columns: DataTableColumn<Job>[] = [
  {
    id: "job",
    header: "Job",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <ListLink
          to={`/dashboard/jobs/${row.original.id}`}
          className="font-medium text-brand-text underline-offset-4 hover:underline"
        >
          {row.original.title || "Untitled job"}
        </ListLink>
        <span className="text-xs text-muted-foreground">
          {[...new Set([row.original.company_name, row.original.employer_name])]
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
    },
    header: "Type",
    cell: ({ row }) => (
      <div className="flex flex-col text-xs">
        <CodeLabel value={row.original.employment_type || "—"} />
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
    },
    header: "Applicants",
    cell: ({ row }) => formatNumber(row.original.applications_count),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <JobStatusBadge status={row.original.status} />,
  },
  {
    id: "posted",
    meta: { priority: "low" },
    header: "Posted",
    cell: ({ row }) => <RelativeTime value={row.original.created_at} />,
  },
]
