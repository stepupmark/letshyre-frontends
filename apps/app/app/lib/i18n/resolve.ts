import { DEFAULT_LOCALE, isLocale, type Locale } from "@workspace/i18n"

/** The site's ?lang, the saved choice, the browser's languages, then English; only locales the app ships. */
export function resolveLocale({
  linked = null,
  saved,
  languages,
  ready,
}: {
  linked?: string | null
  saved: Locale | null
  languages: readonly string[]
  ready: readonly Locale[]
}): Locale {
  const candidates = [
    linked,
    saved,
    ...languages.map((tag) => tag.split("-")[0]),
  ]
  return (
    candidates.find(
      (tag): tag is Locale => isLocale(tag) && ready.includes(tag)
    ) ?? DEFAULT_LOCALE
  )
}
