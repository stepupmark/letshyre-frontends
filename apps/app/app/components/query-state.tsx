import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import type { UseQueryResult } from "@tanstack/react-query"
import { RotateCw } from "lucide-react"
import type { ReactNode } from "react"

import { useDelayed } from "@/hooks/use-delayed"
import { useOnline } from "@/hooks/use-online"

// a failed refetch keeps showing the last good data, with a note to retry
export function QueryState<T>({
  query,
  skeleton,
  error,
  page,
  children,
}: {
  query: Pick<
    UseQueryResult<T>,
    "data" | "isPending" | "isError" | "refetch" | "isRefetching"
  >
  skeleton: ReactNode
  error?: { title: string; body: string }
  page?: boolean
  children: (data: T) => ReactNode
}) {
  const showSkeleton = useDelayed(query.isPending)

  if (query.data !== undefined)
    return query.isError ? (
      <div className="flex flex-col gap-4">
        <RefreshNote
          onRetry={() => void query.refetch()}
          retrying={query.isRefetching}
        />
        {children(query.data)}
      </div>
    ) : (
      children(query.data)
    )
  if (query.isError) {
    return (
      <LoadError
        onRetry={() => void query.refetch()}
        retrying={query.isRefetching}
        title={error?.title}
        body={error?.body}
        page={page}
      />
    )
  }
  return showSkeleton ? skeleton : null
}

export function LoadError({
  onRetry,
  retrying = false,
  title,
  body,
  onFirstPage,
  page = false,
}: {
  onRetry: () => void
  retrying?: boolean
  title?: string
  body?: string
  onFirstPage?: () => void
  /** it stands in for the whole page, so its title is the h1 */
  page?: boolean
}) {
  const Title = page ? "h1" : "p"
  const { t } = useTranslation("common")
  const online = useOnline()
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-lg border p-6"
    >
      <div>
        <Title
          tabIndex={page ? -1 : undefined}
          className="font-medium outline-none"
        >
          {title ?? t("state.error")}
        </Title>
        <p className="mt-1 text-sm text-muted-foreground">
          {body ?? (online ? t("state.errorBody") : t("state.offlineBody"))}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={retrying}
        >
          <RotateCw
            className={
              retrying ? "animate-spin motion-reduce:animate-none" : undefined
            }
          />
          {t("state.retry")}
        </Button>
        {onFirstPage && (
          <Button variant="ghost" size="sm" onClick={onFirstPage}>
            {t("table.firstPage")}
          </Button>
        )}
      </div>
    </div>
  )
}

export function RefreshNote({
  onRetry,
  retrying,
}: {
  onRetry: () => void
  retrying: boolean
}) {
  const { t } = useTranslation("common")
  return (
    <p
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm text-muted-foreground"
    >
      {t("state.refreshFailed")}
      <Button variant="ghost" size="sm" disabled={retrying} onClick={onRetry}>
        <RotateCw
          className={
            retrying ? "animate-spin motion-reduce:animate-none" : undefined
          }
        />
        {t("state.retry")}
      </Button>
    </p>
  )
}
