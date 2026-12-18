import { dateTimeFormat } from "@workspace/i18n"

import type { ScorecardItem } from "../schemas/candidate.schema"

export const timeOf = (item: ScorecardItem) => {
  const time = Date.parse(item.created_at ?? "")
  return Number.isNaN(time) ? null : time
}

// undated scorecards go last
export const newestFirst = (items: ScorecardItem[]) =>
  items.toSorted((a, b) => (timeOf(b) ?? 0) - (timeOf(a) ?? 0))

export const roleOf = (item: ScorecardItem) => {
  const role = item.category_scores?.candidate_role?.trim()
  return role === "" ? null : (role ?? null)
}

export const takenOn = (item: ScorecardItem, locale: string) => {
  const time = timeOf(item)
  return time === null
    ? null
    : dateTimeFormat(locale, { dateStyle: "medium" }).format(time)
}
