import type { Share } from "../schemas/dashboard.schema"

function titleCase(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/(?<![\p{L}\p{M}\p{N}'’]|\p{L}\.)\p{L}/gu, (char) =>
      char.toUpperCase()
    )
    .trim()
}

// "C", "C++" and "C#" differ only by symbols; ".NET" by its first dot
const keyOf = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/(?!^)\.|[^\p{L}\p{M}\p{N}+#. ]/gu, "")

/** Merges near-duplicates like "React" / "react" / "Reacts" and sorts by count. */
export function toShares(
  items: { name: string; count: number; percentage: number }[]
): Share[] {
  const names = new Set(items.map((item) => keyOf(item.name)))
  const merged = new Map<string, Share>()
  for (const item of items) {
    const name = keyOf(item.name)
    // short names such as "AWS" aren't plurals
    const singular = name.replace(/(?<=\w{3})s$/, "")
    const key = names.has(singular) ? singular : name
    const existing = merged.get(key)
    if (existing) {
      existing.count += item.count
      existing.percentage += item.percentage
    } else {
      merged.set(key, {
        label: titleCase(item.name),
        count: item.count,
        percentage: item.percentage,
      })
    }
  }
  return [...merged.values()]
    .map((share) => ({
      ...share,
      percentage: Math.round(share.percentage * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count)
}
