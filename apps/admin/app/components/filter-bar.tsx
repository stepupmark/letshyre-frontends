import type { ReactNode } from "react"
import { SlidersHorizontal } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"

interface FilterBarProps {
  search?: ReactNode
  children?: ReactNode
  /** How many of the filters inside the popover are set. */
  activeCount?: number
}

export function FilterBar({
  search,
  children,
  activeCount = 0,
}: FilterBarProps) {
  return (
    <>
      {search}
      {children && (
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>
            <SlidersHorizontal /> Filters
            {activeCount > 0 && (
              <Badge variant="secondary" className="tabular-nums">
                {activeCount}
                <span className="sr-only"> set</span>
              </Badge>
            )}
          </PopoverTrigger>
          <PopoverContent align="start" className="grid w-80 gap-4">
            {children}
          </PopoverContent>
        </Popover>
      )}
    </>
  )
}

export function FilterField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-2">
      <span aria-hidden className="text-sm font-medium">
        {label}
      </span>
      {children}
    </div>
  )
}
