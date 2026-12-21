import {
  DEFAULT_LOCALE,
  isLocale,
  readLocaleCookie,
  writeLocaleCookie,
  type Locale,
} from "@workspace/i18n"

function resolveLocale({
  linked,
  saved,
  languages,
  ready,
}: {
  linked: string | null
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

export function initialLocale(
  ready: readonly Locale[],
  domain?: string
): Locale {
  const url = new URL(window.location.href)
  const linked = url.searchParams.get("lang")
  const locale = resolveLocale({
    linked,
    saved: readLocaleCookie(document.cookie),
    languages: navigator.languages,
    ready,
  })

  if (linked !== null) {
    if (linked === locale) writeLocaleCookie(locale, { domain })
    url.searchParams.delete("lang")
    window.history.replaceState(window.history.state, "", url)
  }
  return locale
}
