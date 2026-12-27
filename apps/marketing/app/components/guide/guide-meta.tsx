import { cn } from "@workspace/ui/lib/utils"
import { ArrowDownIcon, type LucideIcon } from "lucide-react"

export function GuideMeta({
  icon: Icon,
  detail,
  anchor,
  label,
  centered = false,
}: {
  icon: LucideIcon
  detail: string
  anchor: string
  label: string
  centered?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground",
        centered && "justify-center max-sm:flex-col max-sm:gap-y-0"
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2 wrap-anywhere">
        <Icon aria-hidden className="size-4 shrink-0 text-brand-text" />
        {detail}
      </span>
      <a
        className="text-link inline-flex min-h-8 items-center gap-1 wrap-anywhere"
        href={`#${anchor}`}
      >
        {label}
        {centered && <ArrowDownIcon aria-hidden className="size-4" />}
      </a>
    </div>
  )
}
