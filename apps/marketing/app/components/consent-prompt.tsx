import { setConsent } from "@workspace/analytics"
import { ConsentBanner } from "@workspace/blocks/consent-banner"
import { localePath } from "@workspace/i18n"
import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { Link } from "react-router"

import { PAGES } from "@/lib/pages"

export default function ConsentPrompt() {
  const { t } = useTranslation("common")
  const lang = useLocale()

  return (
    <ConsentBanner
      label={t("consent.label")}
      acceptLabel={t("consent.accept")}
      rejectLabel={t("consent.reject")}
      onAccept={() => {
        setConsent(true)
      }}
      onReject={() => {
        setConsent(false)
      }}
    >
      <Trans
        t={t}
        i18nKey="consent.body"
        components={[
          <Link key="policy" to={localePath(lang, PAGES.privacy.path)} />,
        ]}
      />
    </ConsentBanner>
  )
}
