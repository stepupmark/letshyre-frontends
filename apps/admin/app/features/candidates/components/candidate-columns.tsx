import { Button } from "@workspace/ui/components/button"
import { Progress } from "@workspace/ui/components/progress"

import type { DataTableColumn } from "@/components/data-table/features"
import { RelativeTime } from "@/components/relative-time"

import type { Candidate } from "../schemas/candidates.schema"
import { ProfileLink } from "./profile-link"

export const columns: DataTableColumn<Candidate>[] = [
  {
    id: "candidate",
    meta: {
      csv: (row) => ({
        Name: row.name,
        Email: row.email,
        Phone: row.phone_number,
      }),
    },
    header: "Candidate",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <ProfileLink
          id={row.original.id}
          className="font-medium underline-offset-4 hover:underline"
        >
          {row.original.name || "Unnamed"}
        </ProfileLink>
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
      csv: (row) => ({ Industry: row.preferred_industry }),
    },
    header: "Industry",
    cell: ({ row }) => row.original.preferred_industry || "—",
  },
  {
    id: "location",
    meta: { priority: "low", csv: (row) => ({ Location: row.location }) },
    header: "Location",
    cell: ({ row }) => row.original.location || "—",
  },
  {
    id: "profile",
    meta: { csv: (row) => ({ "Profile %": row.profile_completion_score }) },
    header: "Profile",
    cell: ({ row }) => (
      <div className="flex w-28 items-center gap-2">
        <Progress
          className="flex-1"
          value={row.original.profile_completion_score}
          aria-label={`Profile ${row.original.profile_completion_score}% complete`}
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          {row.original.profile_completion_score}%
        </span>
      </div>
    ),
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
        render={<ProfileLink id={row.original.id} />}
      >
        View
      </Button>
    ),
  },
]
