const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`

// the API writes total experience as years.months, so "3.11" is 3 years 11 months
export function experienceText(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return null
  const raw = String(value).trim()
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw)
  if (!match) return raw
  const years = Number(match[1])
  let part = match[2] ?? ""
  // a two-decimal column pads "3.5" to "3.50"
  if (Number(part) > 11 && part.endsWith("0")) part = part.slice(0, -1)
  const months = Number(part || 0)
  if (months > 11) return `${raw} years`
  if (years === 0 && months > 0) return plural(months, "month")
  if (months === 0) return plural(years, "year")
  return `${years}.${part} years`
}
