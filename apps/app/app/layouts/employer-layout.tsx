import { ROLES } from "@workspace/auth"
import { useQuery } from "@tanstack/react-query"
import { href, Navigate } from "react-router"

import { AccountError } from "@/components/account-error"
import { AppLoading } from "@/components/app-loading"
import { BareHeader } from "@/components/bare-header"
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
  if (!company.data)
    // a retry is pending again, so the count keeps the error on screen until it loads
    return company.errorUpdateCount === 0 ? (
      <AppLoading />
    ) : (
      <>
        <BareHeader />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 outline-none sm:px-6"
        >
          <AccountError
            onRetry={() => void company.refetch()}
            retrying={company.isFetching}
          />
        </main>
      </>
    )
  if (!hasBusinessProof(company.data))
    return <Navigate to={href("/employer/onboarding")} replace />

  return (
    <DashboardShell area="employer" photo={company.data.kyc?.company_logo} />
  )
}
