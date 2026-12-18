import { numberFormat } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"

import { formatYearsMonths } from "@/lib/experience"

import type { Notice } from "../lib/profile-format"

export function useYearsText(years: number | null | undefined) {
  const { t } = useTranslation("candidate")
  const locale = useLocale()
  if (years == null) return null
  return formatYearsMonths(years, locale) ?? t("profile.fresher")
}

export function useNoticeText(notice: Notice) {
  const { t } = useTranslation("candidate")
  const locale = useLocale()
  switch (notice.kind) {
    case "unknown":
      return null
    case "now":
      return t("profile.immediate")
    case "text":
      return notice.text
    case "days":
      return t("profile.notice", {
        count: notice.days,
        formatted: numberFormat(locale).format(notice.days),
      })
  }
}
