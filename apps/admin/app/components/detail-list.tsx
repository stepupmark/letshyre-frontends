import type { ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"

export function DetailList({
  items,
}: {
  items: { label: string; value: ReactNode; wide?: boolean }[]
}) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.label}
          className={cn("min-w-0", item.wide && "sm:col-span-2")}
        >
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="mt-0.5 text-sm wrap-break-word">
            {item.value || item.value === 0 ? (
              item.value
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
