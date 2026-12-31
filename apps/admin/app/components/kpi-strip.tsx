import type { ReactNode } from "react"
import { Link } from "react-router"
import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ErrorState } from "@/components/feedback/error-state"

export interface Kpi {
  label: string
  value: ReactNode
  hint?: ReactNode
  /** The list behind the number, already filtered to match it. */
  href?: string
}

// each item draws its own start and top border and the negative margins tuck the outer ones
// under the strip's border, so a second row still divides cleanly
export function KpiStrip({
  items,
  lead = false,
  loading = false,
  error,
  onRetry,
  className,
}: {
  items: Kpi[]
  /** Makes the first figure larger and wider than the rest. */
  lead?: boolean
  loading?: boolean
  error?: unknown
  onRetry?: () => void
  className?: string
}) {
  if (error)
    return (
      <ErrorState
        title="Couldn't load the summary"
        error={error}
        onRetry={onRetry}
        className={cn("rounded-lg border", className)}
      />
    )

  return (
    <dl
      className={cn(
        "grid overflow-hidden rounded-lg border",
        items.length === 2 && "grid-cols-2",
        items.length === 3 && (lead ? "grid-cols-4" : "grid-cols-3"),
        items.length === 4 && "grid-cols-4",
        items.length === 5 && "grid-cols-5",
        items.length >= 6 && "grid-cols-3",
        className
      )}
    >
      {items.map((kpi, index) => (
        <div
          key={kpi.label}
          className={cn(
            "relative -ms-px -mt-px flex min-w-0 flex-col border-s border-t px-4 py-3",
            lead && (index === 0 ? "col-span-2" : "justify-end"),
            kpi.href && "focus-within:bg-muted/50 hover:bg-muted/50"
          )}
        >
          <dt className="text-sm text-muted-foreground">
            {kpi.href ? (
              <Link
                to={kpi.href}
                className="outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
              >
                {kpi.label}
              </Link>
            ) : (
              kpi.label
            )}
          </dt>
          <dd
            className={cn(
              "mt-1 font-semibold tracking-tight text-brand-text",
              !lead && "text-2xl",
              lead && (index === 0 ? "text-3xl" : "text-xl")
            )}
          >
            {loading ? <Skeleton className="h-8 w-20" /> : kpi.value}
          </dd>
          {kpi.hint && !loading && (
            <dd className="mt-0.5 text-xs text-muted-foreground">{kpi.hint}</dd>
          )}
        </div>
      ))}
    </dl>
  )
}
