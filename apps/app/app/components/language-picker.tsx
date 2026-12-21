import { LanguageSwitcher } from "@workspace/blocks/language-switcher"
import type { Locale } from "@workspace/i18n"
import { useTranslation } from "@workspace/i18n/react"
import { useLocation } from "react-router"

import { env } from "@/lib/env"
import { APP_LOCALES, locale } from "@/lib/i18n"

export function LanguagePicker({
  display = "code",
  className,
}: {
  display?: "name" | "code"
  className?: string
}) {
  const { t } = useTranslation("shell")
  const { pathname, search, hash } = useLocation()

  if (!env.VITE_LANGUAGE_SWITCHER || APP_LOCALES.length < 2) return null

  function hrefFor(lang: Locale) {
    const params = new URLSearchParams(search)
    params.set("lang", lang)
    return `${pathname}?${params.toString()}${hash}`
  }

  return (
    <LanguageSwitcher
      current={locale}
      locales={APP_LOCALES}
      label={t("user.language")}
      searchLabel={t("user.searchLanguage")}
      emptyLabel={t("user.noLanguage")}
      hrefFor={hrefFor}
      display={display}
      className={className}
    />
  )
}
