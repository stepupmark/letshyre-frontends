import { createHash } from "node:crypto"

import type { Catalog } from "../../packages/i18n/src/create-i18n.ts"

export interface Review {
  reviewer: string
  /** YYYY-MM-DD */
  date: string
  /** The `revisions` the report gave for the text that was reviewed. */
  revisions: Record<string, string>
}

// published in English only, so there is nothing to review
const ENGLISH_ONLY = new Set(["candidateGuide", "employerGuide"])

/** A hash per namespace of the English and its translation, so a change to either one shows. */
export function revisions(
  english: Map<string, Catalog>,
  target: Map<string, Catalog>
): Record<string, string> {
  return Object.fromEntries(
    [...english]
      .filter(([ns]) => !ENGLISH_ONLY.has(ns))
      .map(([ns, source]) => [
        ns,
        createHash("sha256")
          .update(JSON.stringify([source, target.get(ns) ?? null]))
          .digest("hex"),
      ])
  )
}

function validDate(date: string) {
  const parsed = new Date(date + "T00:00:00Z")
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed <= new Date() &&
    parsed.toISOString().slice(0, 10) === date
  )
}

/** The namespaces a native speaker still has to check: all of them without a valid record. */
export function unreviewed(
  review: Partial<Review> | undefined,
  current: Record<string, string>
): string[] {
  const signed = review?.reviewer?.trim() && validDate(review.date ?? "")
  return Object.keys(current).filter(
    (ns) => !signed || review?.revisions?.[ns] !== current[ns]
  )
}
