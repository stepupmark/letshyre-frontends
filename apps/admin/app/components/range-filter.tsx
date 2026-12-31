import { useState } from "react"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

interface Range {
  from: string
  to: string
}

interface RangeFilterProps extends Range {
  onChange: (range: Range) => void
}

interface RangeInputsProps extends RangeFilterProps {
  type: "date" | "number"
  labels: Range
  placeholders?: Range
  isComplete: (value: string) => boolean
  isReversed: (range: Range) => boolean
  reversedMessage: string
}

// what is typed stays here until it makes sense as a filter
function RangeInputs({
  type,
  from,
  to,
  onChange,
  labels,
  placeholders,
  isComplete,
  isReversed,
  reversedMessage,
}: RangeInputsProps) {
  const [draft, setDraft] = useState<Range>({ from, to })
  const [applied, setApplied] = useState<Range>({ from, to })
  if (applied.from !== from || applied.to !== to) {
    setApplied({ from, to })
    setDraft({ from, to })
  }
  const reversed =
    isComplete(draft.from) && isComplete(draft.to) && isReversed(draft)

  const input = (side: keyof Range) => (
    <Input
      type={type}
      min={type === "number" ? 0 : undefined}
      aria-label={labels[side]}
      aria-invalid={reversed}
      placeholder={placeholders?.[side]}
      className="min-w-0 flex-1"
      value={draft[side]}
      onChange={(event) => {
        const next = { ...draft, [side]: event.target.value }
        setDraft(next)
        // a half-typed value reads as empty, which would drop the filter
        if (event.target.validity.badInput) return
        if (isComplete(next.from) && isComplete(next.to) && !isReversed(next))
          onChange(next)
      }}
    />
  )

  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-2">
        {input("from")}
        <span className="shrink-0 text-sm text-muted-foreground">to</span>
        {input("to")}
      </div>
      {reversed && <FieldError>{reversedMessage}</FieldError>}
    </div>
  )
}

// typing 2026 passes through the years 2, 20 and 202
const isWholeDate = (value: string) => !value || value >= "1900"

export function DateRangeFilter(props: RangeFilterProps) {
  return (
    <RangeInputs
      {...props}
      type="date"
      labels={{ from: "From date", to: "To date" }}
      isComplete={isWholeDate}
      isReversed={({ from, to }) => Boolean(from && to) && from > to}
      reversedMessage="The end date is before the start date"
    />
  )
}

export function AmountRangeFilter(props: RangeFilterProps) {
  return (
    <RangeInputs
      {...props}
      type="number"
      labels={{ from: "Minimum amount", to: "Maximum amount" }}
      placeholders={{ from: "Min", to: "Max" }}
      isComplete={() => true}
      isReversed={({ from, to }) =>
        Boolean(from && to) && Number(from) > Number(to)
      }
      reversedMessage="The maximum is below the minimum"
    />
  )
}
