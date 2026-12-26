import { Trans, useTranslation } from "@workspace/i18n/react"

import { HIGHLIGHT } from "@/components/highlight"
import { PageHeader } from "@/components/section"

import { AppChecks } from "./art/app-checks"
import { GetInstaller } from "./get-installer"

export function DownloadHero() {
  const { t } = useTranslation("download")

  return (
    <PageHeader
      eyebrow={`${t("meta.crumb")} · Windows`}
      title={<Trans t={t} i18nKey="title" components={HIGHLIGHT} />}
      description={t("subtitle")}
      art={<AppChecks />}
    >
      <GetInstaller />
    </PageHeader>
  )
}
