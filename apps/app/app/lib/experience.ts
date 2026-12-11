import { z } from "zod"

// the API writes experience as years.months, so "1.10" is 1 year 10 months, not 1.1 years
export const yearsFromApi = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") return null
  const raw = typeof value === "number" ? value.toFixed(2) : value.trim()
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw)
  if (!match) return null
  const years = Number(match[1])
  const months = Number(match[2] ?? 0)
  if (months > 11) return Number(raw)
  return years + months / 12
}

export const experienceYears = z
  .union([z.number(), z.string()])
  .nullish()
  .transform(yearsFromApi)

/** 1.8333 → "1 year, 10 months"; null when it rounds to under a month. */
export function formatExperience(
  years: number,
  locale: string,
  unitDisplay: "long" | "short" = "long"
) {
  const total = Math.round(years * 12)
  if (total <= 0) return null
  const unit = (value: number, name: "year" | "month") =>
    new Intl.NumberFormat(locale, {
      style: "unit",
      unit: name,
      unitDisplay,
    }).format(value)
  const parts = [
    total >= 12 ? unit(Math.floor(total / 12), "year") : null,
    total % 12 ? unit(total % 12, "month") : null,
  ].filter((part) => part !== null)
  return new Intl.ListFormat(locale, { type: "unit" }).format(parts)
}
