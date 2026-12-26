import type { LucideIcon } from "lucide-react"

export function GuideMeta({
  icon: Icon,
  detail,
  anchor,
  label,
}: {
  icon: LucideIcon
  detail: string
  anchor: string
  label: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-2">
        <Icon aria-hidden className="size-4 shrink-0 text-brand-text" />
        {detail}
      </span>
      <a className="text-link" href={`#${anchor}`}>
        {label}
      </a>
    </div>
  )
}
