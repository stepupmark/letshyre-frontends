import { Trans, useTranslation } from "@workspace/i18n/react"

import { PageHeader } from "@/components/section"

import { AppChecks } from "./art/app-checks"
import { GetInstaller } from "./get-installer"

// where the title isn't built around an article, the app's name stays on one line if it fits
const NAME = {
  hl: (
    <span className="text-brand [&:lang(ar,bn,hi,ja,kn,ko,ml,ta,te,ur)]:inline-block" />
  ),
}

export function DownloadHero() {
  const { t } = useTranslation("download")

  return (
    <PageHeader
      eyebrow={t("meta.crumb")}
      title={<Trans t={t} i18nKey="title" components={NAME} />}
      description={t("subtitle")}
      art={<AppChecks />}
    >
      <GetInstaller />
    </PageHeader>
  )
}
