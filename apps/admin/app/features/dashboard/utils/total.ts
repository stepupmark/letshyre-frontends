/** Null when any part is missing, since a partial sum would pass for the real one. */
export function total(values: (number | null)[]) {
  return values.reduce<number | null>(
    (sum, value) => (sum === null || value === null ? null : sum + value),
    0
  )
}
