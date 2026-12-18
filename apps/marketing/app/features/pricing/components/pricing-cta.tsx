import { useLocale, useTranslation } from "@workspace/i18n/react"

import { CtaBand } from "@/components/cta-band"
import { useAppLinks } from "@/hooks/use-app-links"

import { salesContactPath } from "../lib/checkout-url"

export function PricingCta() {
  const links = useAppLinks()
  const { t } = useTranslation("pricing")
  const lang = useLocale()

  return (
    <CtaBand
      title={t("cta.title")}
      description={t("cta.body")}
      primary={{
        label: t("cta.primary"),
        href: links.employerRegister,
      }}
      secondary={{ label: t("cta.secondary"), to: salesContactPath(lang) }}
    />
  )
}
