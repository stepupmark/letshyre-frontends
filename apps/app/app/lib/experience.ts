import { numberFormat } from "@workspace/i18n"
import { z } from "zod"

// the API writes experience as years.months, so "1.10" is 1 year 10 months, not 1.1 years
export const yearsFromApi = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") return null
  const raw = typeof value === "number" ? value.toFixed(2) : value.trim()
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw)
  if (!match) return null
  const years = Number(match[1])
  const part = match[2] ?? "0"
  // a two-decimal column pads "1.7" to "1.70"
  const months = Number(
    Number(part) > 11 && part.endsWith("0") ? part.slice(0, -1) : part
  )
  if (months > 11) return Number(raw)
  return years + months / 12
}

/** 41 months → "3.5"; 47 → "3.11". */
export const toApiYears = (months: number) =>
  `${Math.floor(months / 12)}.${months % 12}`

export const experienceYears = z
  .union([z.number(), z.string()])
  .nullish()
  .transform(yearsFromApi)

/** 3.5 → "3.6 years", 3.9167 → "3.11 years" (years.months), 0.75 → "9 months"; null under a month. */
export function formatYearsMonths(
  years: number,
  locale: string,
  unitDisplay: "long" | "short" = "long"
) {
  const total = Math.round(years * 12)
  if (total <= 0) return null
  const months = total % 12
  const digits = total >= 12 && months ? String(months).length : 0
  return numberFormat(locale, {
    style: "unit",
    unit: total < 12 ? "month" : "year",
    unitDisplay,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(total < 12 ? total : Math.floor(total / 12) + months / 10 ** digits)
}
