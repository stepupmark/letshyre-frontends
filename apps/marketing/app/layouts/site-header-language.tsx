import { LanguageSwitcher } from "@workspace/blocks/language-switcher"
import { LOCALES, localePath, writeLocaleCookie } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import type { ComponentProps } from "react"
import { useLocation } from "react-router"

import { usePageLocales } from "@/hooks/use-page-locales"
import { env } from "@/lib/env"

type Props = Pick<
  ComponentProps<typeof LanguageSwitcher>,
  "display" | "side" | "closeOnScroll" | "className"
>

export function SiteLanguageSwitcher(props: Props) {
  const { t } = useTranslation("common")
  const lang = useLocale()
  const { search, hash } = useLocation()
  const { locales, path } = usePageLocales()

  if (!env.VITE_LANGUAGE_SWITCHER) return null

  return (
    <LanguageSwitcher
      {...props}
      current={lang}
      locales={locales.length ? locales : LOCALES}
      label={t("nav.language")}
      searchLabel={t("nav.searchLanguage")}
      emptyLabel={t("nav.noLanguage")}
      hrefFor={(l) => localePath(l, path) + search + hash}
      onSelect={(l) => {
        writeLocaleCookie(l, { domain: env.VITE_COOKIE_DOMAIN })
      }}
    />
  )
}
