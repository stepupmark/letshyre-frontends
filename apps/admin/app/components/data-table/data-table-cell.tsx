import type { ComponentProps } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { TableCell, TableHead } from "@workspace/ui/components/table"

interface Placement {
  meta?: { align?: "end"; priority?: "low" }
  /** The first column stays put while the rest scroll. */
  index: number
}

export function DataTableHead({
  meta,
  index,
  className,
  ...props
}: Placement & ComponentProps<typeof TableHead>) {
  return (
    <TableHead
      className={cn(
        meta?.align === "end" && "text-end tabular-nums",
        meta?.priority === "low" && "hidden lg:table-cell",
        index === 0 &&
          "sticky inset-s-0 z-10 bg-muted after:absolute after:inset-y-0 after:inset-e-0 after:w-px after:bg-border",
        className
      )}
      {...props}
    />
  )
}

export function DataTableCell({
  meta,
  index,
  className,
  ...props
}: Placement & ComponentProps<typeof TableCell>) {
  return (
    <TableCell
      className={cn(
        meta?.align === "end" && "text-end tabular-nums",
        meta?.priority === "low" && "hidden lg:table-cell",
        index === 0 &&
          "sticky inset-s-0 z-10 bg-background group-hover/row:bg-muted group-data-active/row:bg-brand-muted after:absolute after:inset-y-0 after:inset-e-0 after:w-px after:bg-border",
        className
      )}
      {...props}
    />
  )
}
