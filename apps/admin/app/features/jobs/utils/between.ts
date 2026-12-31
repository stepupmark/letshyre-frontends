type Bound = number | null | undefined

/** "5–8 LPA", or "From 5 LPA" and "Up to 8 LPA" when one end is open. */
export function between(min: Bound, max: Bound, unit: string) {
  if (min == null && max == null) return null
  if (max == null) return `From ${min} ${unit}`
  if (min == null) return `Up to ${max} ${unit}`
  return min === max ? `${min} ${unit}` : `${min}–${max} ${unit}`
}
