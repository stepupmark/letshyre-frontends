import type { DataTableColumn } from "@/components/data-table/features"
import { ListLink } from "@/components/list-link"
import { RelativeTime } from "@/components/relative-time"

import type { Candidate } from "../schemas/candidates.schema"

export const columns: DataTableColumn<Candidate>[] = [
  {
    id: "candidate",
    header: "Candidate",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <ListLink
          to={`/dashboard/candidates/${row.original.id}`}
          className="font-medium text-brand-text underline-offset-4 hover:underline"
        >
          {row.original.name || "Unnamed"}
        </ListLink>
        <span className="text-xs text-muted-foreground">
          {[row.original.email, row.original.phone_number]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    ),
  },
  {
    id: "industry",
    meta: {
      priority: "low",
    },
    header: "Industry",
    cell: ({ row }) => row.original.preferred_industry || "—",
  },
  {
    id: "location",
    meta: { priority: "low" },
    header: "Location",
    cell: ({ row }) => row.original.location || "—",
  },
  {
    id: "joined",
    header: "Joined",
    cell: ({ row }) => <RelativeTime value={row.original.created_at} />,
  },
]
