import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { BriefcaseBusiness, MapPin } from "lucide-react"
import { useId } from "react"

import type { JobChoice } from "../lib/job-choice"

export function JobPicker({
  label,
  placeholder,
  choices,
  value,
  onChange,
}: {
  label: string
  placeholder: string
  choices: JobChoice[]
  value: string | undefined
  onChange: (id: string) => void
}) {
  const id = useId()
  return (
    <div className="flex w-full min-w-0 flex-col gap-2 sm:max-w-sm">
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={choices}
        value={value ?? null}
        onValueChange={(next) => {
          if (next) onChange(next)
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <BriefcaseBusiness
            aria-hidden="true"
            className="text-muted-foreground"
          />
          <SelectValue placeholder={placeholder} className="truncate" />
        </SelectTrigger>
        <SelectContent>
          {choices.map((choice) => (
            <SelectItem
              key={choice.value}
              value={choice.value}
              className="py-2.5"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{choice.label}</span>
                {choice.place && (
                  <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-3 shrink-0" />
                    <span className="truncate">{choice.place}</span>
                  </span>
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
