import type { ReactNode } from "react"

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0 sm:flex-1 sm:basis-64">
        <h1
          tabIndex={-1}
          className="text-2xl font-semibold tracking-tight text-balance wrap-break-word text-brand-text outline-none sm:text-3xl"
        >
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap gap-2 sm:shrink-0">{actions}</div>
      )}
    </div>
  )
}
