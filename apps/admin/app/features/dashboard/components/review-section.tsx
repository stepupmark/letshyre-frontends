import { KpiStrip } from "@/components/kpi-strip"
import { formatNumber } from "@/lib/format"

import { DashboardSection } from "./section"

export interface PendingReview {
  kyc: number | undefined
  loading: boolean
}

export function ReviewSection({ pending }: { pending: PendingReview }) {
  return (
    <DashboardSection
      title="Needs review"
      description="Employers waiting on an admin."
    >
      <KpiStrip
        className="max-w-xs"
        loading={pending.loading}
        items={[
          {
            label: "KYC requests",
            value: formatNumber(pending.kyc),
            href: "/dashboard/kyc",
          },
        ]}
      />
    </DashboardSection>
  )
}
