const INDIAN = new Set(["en", "hi", "bn", "te", "ta", "kn", "ml", "ur"])

// Indian grouping and dates for India's languages, and 0-9 digits everywhere, as invoices use
export function intlLocale(locale: string): string {
  const language = locale.split("-")[0] ?? locale
  return `${INDIAN.has(language) ? `${language}-IN` : language}-u-nu-latn`
}

const cache = new Map<string, unknown>()

function cached<T>(
  kind: string,
  locale: string,
  options: object,
  create: (tag: string) => T
): T {
  const tag = intlLocale(locale)
  const key = `${kind}|${tag}|${JSON.stringify(options)}`
  let formatter = cache.get(key) as T | undefined
  if (!formatter) {
    formatter = create(tag)
    cache.set(key, formatter)
  }
  return formatter
}

export const numberFormat = (
  locale: string,
  options: Intl.NumberFormatOptions = {}
) =>
  cached(
    "number",
    locale,
    options,
    (tag) => new Intl.NumberFormat(tag, options)
  )

export const dateTimeFormat = (
  locale: string,
  options: Intl.DateTimeFormatOptions = {}
) =>
  cached(
    "date",
    locale,
    options,
    (tag) => new Intl.DateTimeFormat(tag, options)
  )

export const relativeTimeFormat = (
  locale: string,
  options: Intl.RelativeTimeFormatOptions = { numeric: "auto" }
) =>
  cached(
    "relative",
    locale,
    options,
    (tag) => new Intl.RelativeTimeFormat(tag, options)
  )

export const listFormat = (
  locale: string,
  options: Intl.ListFormatOptions = { type: "conjunction" }
) => cached("list", locale, options, (tag) => new Intl.ListFormat(tag, options))

type DateInput = Date | string | number

function toDate(value: DateInput): Date | null {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatNumber(
  locale: string,
  value: number,
  options: Intl.NumberFormatOptions = {}
): string {
  return numberFormat(locale, options).format(value)
}

// narrowSymbol, or Spanish and Italian print "INR" and Indonesian "Rs"
export function formatCurrency(
  locale: string,
  value: number,
  currency = "INR",
  options: Intl.NumberFormatOptions = {}
): string {
  return formatNumber(locale, value, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    ...options,
  })
}

/** Returns `null` for values that aren't a valid date. */
export function formatDate(
  locale: string,
  value: DateInput,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }
): string | null {
  const date = toDate(value)
  return date ? dateTimeFormat(locale, options).format(date) : null
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
  ["second", 1],
]

/** "3 days ago", "in 2 hours". `now` is injectable for tests and prerendering. */
export function formatRelative(
  locale: string,
  value: DateInput,
  now: DateInput = Date.now()
): string | null {
  const date = toDate(value)
  const base = toDate(now)
  if (!date || !base) return null

  const seconds = Math.round((date.getTime() - base.getTime()) / 1000)
  const [unit, size] = UNITS.find(([, s]) => Math.abs(seconds) >= s) ?? [
    "second",
    1,
  ]
  return relativeTimeFormat(locale).format(Math.round(seconds / size), unit)
}

export function formatList(
  locale: string,
  items: readonly string[],
  options: Intl.ListFormatOptions = { type: "conjunction" }
): string {
  return listFormat(locale, options).format(items)
}
