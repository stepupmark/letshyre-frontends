import { useTranslation } from "@workspace/i18n/react"
import { Skeleton } from "@workspace/ui/components/skeleton"

const ROWS = [0, 1, 2, 3, 4, 5, 6, 7]
const CARDS = [0, 1, 2, 3]

export function SendLogSkeleton() {
  const { t } = useTranslation("common")
  return (
    <div
      role="status"
      aria-label={t("state.loading")}
      className="flex flex-col gap-3"
    >
      <div className="flex min-h-7 items-center justify-between gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="hidden h-7 w-24 md:block" />
      </div>

      <div className="hidden divide-y rounded-lg border md:block">
        <div className="flex h-10 items-center gap-6 px-3">
          <div className="w-48">
            <Skeleton className="h-3 w-20" />
          </div>
          <div className="flex-1">
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="w-40">
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="w-14">
            <Skeleton className="h-3 w-12" />
          </div>
          <div className="flex w-32 justify-end">
            <Skeleton className="h-3 w-12" />
          </div>
        </div>
        {ROWS.map((row) => (
          <div key={row} className="flex h-12 items-center gap-6 px-3">
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="ms-auto h-3.5 w-32" />
          </div>
        ))}
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {CARDS.map((card) => (
          <li key={card} className="flex flex-col gap-2 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3 w-28" />
          </li>
        ))}
      </ul>
    </div>
  )
}
