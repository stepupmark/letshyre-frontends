import { X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

export interface ActiveFilter {
  label: string
  onRemove: () => void
}

export function ActiveFilters({
  filters,
  onClear,
}: {
  filters: ActiveFilter[]
  onClear: () => void
}) {
  if (!filters.length) return null

  return (
    <ul aria-label="Active filters" className="flex flex-wrap gap-2">
      {filters.map(({ label, onRemove }) => (
        <li key={label}>
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Remove filter ${label}`}
            onClick={onRemove}
          >
            {label} <X />
          </Button>
        </li>
      ))}
      <li>
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear all
        </Button>
      </li>
    </ul>
  )
}
