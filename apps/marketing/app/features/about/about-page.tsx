import { Trans, useTranslation } from "@workspace/i18n/react"

import { CtaBand } from "@/components/cta-band"
import { HIGHLIGHT } from "@/components/highlight"
import { Photo } from "@/components/photo"
import { PageHeader } from "@/components/section"
import { useAppLinks } from "@/hooks/use-app-links"

import { Beliefs } from "./components/beliefs"
import { Company } from "./components/company"
import { HowScoringWorks } from "./components/how-scoring-works"
import { Story } from "./components/story"

export function AboutPage() {
  const links = useAppLinks()
  const { t } = useTranslation("about")

  return (
    <>
      <PageHeader
        eyebrow={t("meta.crumb")}
        title={<Trans t={t} i18nKey="hero.title" components={HIGHLIGHT} />}
        description={t("hero.description")}
        art={
          <Photo
            name="home/live-interview"
            alt={t("hero.photo")}
            sizes="(min-width: 80rem) 32rem, (min-width: 30rem) 28rem, 100vw"
            priority
            className="bg-transparent"
          />
        }
        artOnMobile
      />
      <Story />
      <Company />
      <HowScoringWorks />
      <Beliefs />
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
