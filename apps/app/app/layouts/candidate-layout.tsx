import { ROLES } from "@workspace/auth"
import { useQuery } from "@tanstack/react-query"
import { href, Navigate } from "react-router"

import { AccountError } from "@/components/account-error"
import { AppLoading } from "@/components/app-loading"
import { BareHeader } from "@/components/bare-header"
import { SessionGate } from "@/features/auth"
import { myProfileQuery } from "@/features/candidate-onboarding"
import { DashboardShell } from "@/features/shell"
import { guard } from "@/lib/guard"
import { namespaces } from "@/lib/i18n"

export const clientMiddleware = [
  guard([ROLES.candidate]),
  namespaces(["shell", "auth"]),
]

export default function CandidateLayout() {
  // the gate wraps the profile check too, so an expired session asks to sign in instead of failing
  return (
    <SessionGate>
      <CandidateArea />
    </SessionGate>
  )
}

function CandidateArea() {
  const me = useQuery(myProfileQuery())
  // wait for the profile so a candidate without one never sees the dashboard
  if (!me.data)
    // a retry is pending again, so the count keeps the error on screen until it loads
    return me.errorUpdateCount === 0 ? (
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
            onRetry={() => void me.refetch()}
            retrying={me.isFetching}
          />
        </main>
      </>
    )
  if (me.data.is_profile === false)
    return <Navigate to={href("/candidate/onboarding")} replace />

  return <DashboardShell area="candidate" photo={me.data.profile_photo} />
}
