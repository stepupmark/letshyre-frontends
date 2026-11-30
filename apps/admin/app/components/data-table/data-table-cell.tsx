import type { ComponentProps } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { TableCell, TableHead } from "@workspace/ui/components/table"

interface Placement {
  meta?: { align?: "end"; priority?: "low" }
  index: number
  /** How many leading columns stay put while the rest scroll. */
  sticky: number
}

export function DataTableHead({
  meta,
  index,
  sticky,
  className,
  ...props
}: Placement & ComponentProps<typeof TableHead>) {
  return (
    <TableHead
      className={cn(
        meta?.align === "end" && "text-end tabular-nums",
        meta?.priority === "low" && "hidden lg:table-cell",
        index < sticky && "sticky z-10 bg-muted",
        index === 0 && "inset-s-0",
        index === 1 && "inset-s-10",
        index === sticky - 1 &&
          "after:absolute after:inset-y-0 after:inset-e-0 after:w-px after:bg-border",
        className
      )}
      {...props}
    />
  )
}

export function DataTableCell({
  meta,
  index,
  sticky,
  className,
  ...props
}: Placement & ComponentProps<typeof TableCell>) {
  return (
    <TableCell
      className={cn(
        meta?.align === "end" && "text-end tabular-nums",
        meta?.priority === "low" && "hidden lg:table-cell",
        index < sticky &&
          "sticky z-10 bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted group-data-active/row:bg-brand-muted",
        index === 0 && "inset-s-0",
        index === 1 && "inset-s-10",
        index === sticky - 1 &&
          "after:absolute after:inset-y-0 after:inset-e-0 after:w-px after:bg-border",
        className
      )}
      {...props}
    />
  )
}
