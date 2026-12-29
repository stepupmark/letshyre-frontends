import { useTranslation } from "@workspace/i18n/react"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function ScorecardsSkeleton() {
  const { t } = useTranslation("common")
  return (
    <div
      aria-busy="true"
      aria-label={t("state.loading")}
      className="flex flex-col gap-10 sm:gap-12"
    >
      <div className="flex flex-col gap-5 rounded-lg border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-56 max-w-full" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <div className="border-t pt-4">
          <Skeleton className="h-9 w-40 rounded-md" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-36" />
        <div className="divide-y rounded-lg border bg-card">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex min-h-14 items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24 max-sm:hidden" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
