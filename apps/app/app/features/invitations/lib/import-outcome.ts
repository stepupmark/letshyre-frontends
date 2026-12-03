export interface ImportCounts {
  added: number
  duplicates: number
  invalid: number
  overflow: number
}

export function importOutcome(counts: ImportCounts) {
  if (counts.added === 0) return counts.overflow > 0 ? "full" : "noneNew"
  return counts.duplicates + counts.invalid + counts.overflow > 0
    ? "some"
    : "all"
}
