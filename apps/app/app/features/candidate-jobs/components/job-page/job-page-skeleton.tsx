import { useTranslation } from "@workspace/i18n/react"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function JobPageSkeleton() {
  const { t } = useTranslation("common")
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <span className="sr-only" role="status">
        {t("state.loading")}
      </span>
      <div className="flex flex-col gap-5">
        <div className="flex justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="flex items-start gap-4">
          <Skeleton className="size-14 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-8 w-3/4 max-w-md" />
            <Skeleton className="h-4 w-1/2 max-w-xs" />
            <Skeleton className="h-5 w-40" />
          </div>
        </div>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-64 rounded-lg max-lg:h-36" />
        </div>
        <div className="flex flex-col gap-3 lg:col-start-1 lg:row-start-1">
          <Skeleton className="h-5 w-36" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-4 w-full last:w-2/3" />
          ))}
          <Skeleton className="mt-5 h-5 w-48" />
          <div className="flex flex-wrap gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-6 w-24" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
