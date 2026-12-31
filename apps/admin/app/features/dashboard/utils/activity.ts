import { percentChange } from "@/lib/format"

import { total } from "./total"

interface Day {
  date: string
  active_count: number | null
}

/** Splits twice the range, oldest first, into the days shown and the change on the period before. */
export function splitActivity<T extends Day>(days: T[], range: number) {
  const shown = days.slice(-range)
  const sum = (values: T[]) => total(values.map((day) => day.active_count))
  const change =
    days.length >= range * 2
      ? percentChange(sum(shown), sum(days.slice(-range * 2, -range)))
      : null
  return { shown, change }
}
