import { Trans, useTranslation } from "@workspace/i18n/react"

import { CtaBand, HeroActions } from "@/components/cta-band"
import { HIGHLIGHT } from "@/components/highlight"
import { PageHeader } from "@/components/section"
import { useAppLinks } from "@/hooks/use-app-links"
import { COMPANY } from "@/lib/company"

import { Beliefs } from "./components/beliefs"
import { FindUs } from "./components/find-us"
import { Founder } from "./components/founder"
import { Story } from "./components/story"

export function AboutPage() {
  const links = useAppLinks()
  const { t } = useTranslation("about")

  const actions = {
    primary: { label: t("cta.startHiring"), href: links.employerRegister },
    secondary: { label: t("cta.createProfile"), href: links.candidateRegister },
  }

  return (
    <>
      <PageHeader
        eyebrow={t("meta.name")}
        title={<Trans t={t} i18nKey="hero.title" components={HIGHLIGHT} />}
        description={t("hero.description")}
        art={<Founder />}
        artOnMobile
      >
        <HeroActions {...actions} />
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span>
            {t("findUs.founded")} <bdi>{COMPANY.founded}</bdi>
          </span>
          <span aria-hidden>·</span>
          <a href="#company" className="text-link" lang="en">
            {COMPANY.city}, {COMPANY.region}
          </a>
        </p>
      </PageHeader>
      <Story />
      <Beliefs />
      <FindUs />
      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        {...actions}
      />
    </>
  )
}
