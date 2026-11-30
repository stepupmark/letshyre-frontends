import { KpiStrip } from "@/components/kpi-strip"
import { formatNumber } from "@/lib/format"

import { DashboardSection } from "./section"

export interface PendingReview {
  kyc: number | undefined
  jobs: number | undefined
  loading: boolean
}

export function ReviewSection({ pending }: { pending: PendingReview }) {
  return (
    <DashboardSection
      title="Needs review"
      description="Employers and job posts waiting on an admin."
    >
      <KpiStrip
        className="max-w-2xl"
        loading={pending.loading}
        items={[
          {
            label: "KYC requests",
            value: formatNumber(pending.kyc),
            href: "/dashboard/kyc",
          },
          {
            label: "Job posts",
            value: formatNumber(pending.jobs),
            href: "/dashboard/jobs?approval=pending",
          },
        ]}
      />
    </DashboardSection>
  )
}
