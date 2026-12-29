import { numberFormat } from "@workspace/i18n"
/** "Asha Menon" → "AM"; also splits on "@" for names that are still emails. */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/[\s@]+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

/** 0.33 → "33%", or "+33%" when signed. */
export const formatPercent = (value: number, locale: string, signed = false) =>
  numberFormat(locale, {
    style: "percent",
    signDisplay: signed ? "exceptZero" : "auto",
  }).format(value)

/** 24.5 → "24.5" and 80 → "80": a score keeps the precision the API sends. */
export const formatScore = (value: number, locale: string) =>
  numberFormat(locale, { maximumFractionDigits: 2 }).format(value)

/** 78.4 → "78.4 / 100", as the scorecard shows it. */
export const formatScoreOutOf = (value: number, locale: string) =>
  `${formatScore(value, locale)} / ${numberFormat(locale).format(100)}`

/** 24.5 → "24.5%". */
export const formatScorePercent = (value: number, locale: string) =>
  numberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(value / 100)
