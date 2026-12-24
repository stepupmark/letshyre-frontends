import { Trans, useTranslation } from "@workspace/i18n/react"

import { CtaBand } from "@/components/cta-band"
import { HIGHLIGHT } from "@/components/highlight"
import { PageHeader } from "@/components/section"
import { useAppLinks } from "@/hooks/use-app-links"

import { Beliefs } from "./components/beliefs"
import { FindUs } from "./components/find-us"
import { Founder } from "./components/founder"
import { Story } from "./components/story"

export function AboutPage() {
  const links = useAppLinks()
  const { t } = useTranslation("about")

  return (
    <>
      <PageHeader
        eyebrow={t("meta.name")}
        title={<Trans t={t} i18nKey="hero.title" components={HIGHLIGHT} />}
        description={t("hero.description")}
        art={<Founder />}
        artOnMobile
      />
      <Story />
      <Beliefs />
      <FindUs />
      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{
          label: t("cta.startHiring"),
          href: links.employerRegister,
        }}
        secondary={{
          label: t("cta.createProfile"),
          href: links.candidateRegister,
        }}
      />
    </>
  )
}
