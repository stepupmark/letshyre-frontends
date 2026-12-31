import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router"
import { TriangleAlert } from "lucide-react"

import { systemConfigQueries } from "../queries/system-config.queries"

export function MaintenanceNotice() {
  const { data } = useQuery(systemConfigQueries.detail())
  if (!data?.maintenance_mode) return null

  return (
    <div
      role="status"
      className="flex items-center gap-2 border-b bg-warning-muted px-4 py-2 text-sm md:px-6"
    >
      <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden />
      <p>
        <span className="font-medium">Maintenance mode is on.</span> Candidates
        and employers can&apos;t use LetsHyre.
      </p>
      <Link
        to="/dashboard/settings"
        className="ms-auto shrink-0 font-medium underline underline-offset-4"
      >
        Open settings
      </Link>
    </div>
  )
}
