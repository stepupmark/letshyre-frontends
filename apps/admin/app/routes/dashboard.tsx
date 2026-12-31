import { useQuery } from "@tanstack/react-query"

import { requireAdmin, UserMenu } from "@/features/auth"
import { candidateSearch } from "@/features/candidates"
import { jobSearch } from "@/features/jobs"
import { kycQueries } from "@/features/kyc"
import { AppShell } from "@/features/shell"
import { MaintenanceNotice } from "@/features/system-config"

import type { Route } from "./+types/dashboard"

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [requireAdmin]

export const handle = { breadcrumb: "Dashboard" }

const searches = [candidateSearch, jobSearch]

export default function Dashboard() {
  const kyc = useQuery(kycQueries.pendingCount())

  return (
    <AppShell
      account={<UserMenu />}
      notice={<MaintenanceNotice />}
      searches={searches}
      badges={{ "/dashboard/kyc": kyc.data }}
    />
  )
}
