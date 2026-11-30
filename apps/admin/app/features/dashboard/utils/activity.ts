import { percentChange } from "@/lib/format"

interface Day {
  date: string
  active_count: number
}

/** Splits twice the range, oldest first, into the days shown and the change on the period before. */
export function splitActivity<T extends Day>(days: T[], range: number) {
  const shown = days.slice(-range)
  const sum = (values: T[]) =>
    values.reduce((total, day) => total + day.active_count, 0)
  const change =
    days.length >= range * 2
      ? percentChange(sum(shown), sum(days.slice(-range * 2, -range)))
      : null
  return { shown, change }
}
