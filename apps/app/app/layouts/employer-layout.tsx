import { ROLES } from "@workspace/auth"
import { useQuery } from "@tanstack/react-query"
import { href, Navigate } from "react-router"

import { LoadError } from "@/components/query-state"
import { SessionGate } from "@/features/auth"
import { companyQuery, hasBusinessProof } from "@/features/company-profile"
import { DashboardShell } from "@/features/shell"
import { guard } from "@/lib/guard"
import { namespaces } from "@/lib/i18n"

export const clientMiddleware = [
  guard([ROLES.employer]),
  namespaces(["shell", "auth"]),
]

export default function EmployerLayout() {
  return (
    <SessionGate>
      <EmployerArea />
    </SessionGate>
  )
}

function EmployerArea() {
  const company = useQuery(companyQuery())
  // wait for the profile so an employer without a proof of business never sees the dashboard
  if (company.isPending) return <div aria-busy="true" className="min-h-svh" />
  if (company.isError && !company.data)
    return (
      <main className="grid min-h-svh place-items-center p-6">
        <LoadError
          onRetry={() => void company.refetch()}
          retrying={company.isRefetching}
        />
      </main>
    )
  if (!hasBusinessProof(company.data))
    return <Navigate to={href("/employer/onboarding")} replace />

  return (
    <DashboardShell area="employer" photo={company.data.kyc?.company_logo} />
  )
}
