import { Link } from "react-router"
import { ArrowRight, BadgeCheck } from "lucide-react"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ErrorState } from "@/components/feedback/error-state"
import { formatNumber } from "@/lib/format"

export interface PendingReview {
  kyc: number | undefined
  loading: boolean
  error: unknown
  onRetry: () => void
}

/** The work waiting on an admin; nothing at all when there is none. */
export function ReviewSection({ pending }: { pending: PendingReview }) {
  const { kyc } = pending

  if (pending.loading) return <Skeleton className="h-12 w-full rounded-lg" />
  if (kyc === undefined)
    return (
      <ErrorState
        title="Couldn't load the KYC requests"
        error={pending.error}
        onRetry={pending.onRetry}
        className="rounded-lg border"
      />
    )
  if (kyc === 0) return null

  return (
    <Link
      to="/dashboard/kyc"
      className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <BadgeCheck className="size-4 shrink-0 text-brand-text" aria-hidden />
      <span className="font-medium">
        {formatNumber(kyc)} {kyc === 1 ? "KYC request is" : "KYC requests are"}{" "}
        waiting
      </span>
      <span className="ms-auto flex items-center gap-1 text-brand-text">
        Review <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
      </span>
    </Link>
  )
}
