import { ROLES } from "@workspace/auth"
import { useQuery } from "@tanstack/react-query"

import { SessionGate } from "@/features/auth"
import { companyQuery } from "@/features/company-profile"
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
  return (
    <DashboardShell area="employer" photo={company.data?.kyc?.company_logo} />
  )
}
