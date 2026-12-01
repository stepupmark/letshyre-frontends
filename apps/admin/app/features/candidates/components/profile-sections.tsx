import type { ReactNode } from "react"
import { Separator } from "@workspace/ui/components/separator"

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>
}

export function Timeline({
  items,
}: {
  items: { key: string; title: ReactNode; meta: ReactNode; body?: ReactNode }[]
}) {
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={item.key}>
          {index > 0 && <Separator className="mb-4" />}
          <p className="font-medium">{item.title}</p>
          {item.meta && (
            <p className="text-xs text-muted-foreground">{item.meta}</p>
          )}
          {item.body && (
            <div className="mt-2 text-sm whitespace-pre-line text-muted-foreground">
              {item.body}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
