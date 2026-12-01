import type { ReactNode } from "react"
import { Link } from "react-router"
import { ArrowLeft } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ErrorState } from "@/components/feedback/error-state"
import { useListSearch } from "@/hooks/use-list-search"

interface DetailPageProps {
  back?: { to: string; label: string }
  title?: ReactNode
  media?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  /** The query behind the page; children render once it has data. */
  query?: { isError: boolean; error: unknown; refetch: () => unknown }
  ready?: boolean
  children?: ReactNode
}

export function DetailPage({
  back,
  title,
  media,
  meta,
  actions,
  query,
  ready = true,
  children,
}: DetailPageProps) {
  const listSearch = useListSearch()
  const backLink = back && (
    <Button
      variant="ghost"
      size="sm"
      className="-ms-2 mb-4 text-brand-text hover:text-brand-text"
      nativeButton={false}
      render={<Link to={`${back.to}${listSearch}`} />}
    >
      <ArrowLeft className="rtl:-scale-x-100" /> {back.label}
    </Button>
  )

  if (query?.isError)
    return (
      <>
        {backLink}
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      </>
    )

  if (!ready)
    return (
      <>
        {backLink}
        <div className="space-y-4" aria-busy>
          <Skeleton className="h-16 w-full max-w-md rounded-lg" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </>
    )

  return (
    <>
      {backLink}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {media}
          <div className="min-w-0 space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-balance">
              {title}
            </h1>
            {meta && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                {meta}
              </div>
            )}
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </>
  )
}
