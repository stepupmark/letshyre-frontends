import { localePath } from "@workspace/i18n"
import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { BookOpenIcon } from "lucide-react"
import type { ReactNode } from "react"

import { FurtherReading, type Reading } from "@/components/further-reading"
import { CtaBand, HeroActions } from "@/components/cta-band"
import { GuideToc } from "@/components/guide/guide-toc"
import { GuideMeta } from "@/components/guide/guide-meta"
import { HIGHLIGHT } from "@/components/highlight"
import { Container, PageHeader } from "@/components/section"
import { useActiveSection } from "@/hooks/use-active-section"
import { useAppLinks } from "@/hooks/use-app-links"
import { PAGES } from "@/lib/pages"

import { JourneyMap } from "./components/art/journey-map"
import { Chapter } from "./components/chapter"
import { CreditsExplainer } from "./components/credits-explainer"
import { GuideFaq } from "./components/guide-faq"
import { JdChecklist } from "./components/jd-checklist"
import { KeepReady } from "./components/keep-ready"
import { ProfileContents } from "./components/profile-contents"
import { ScoreExplainer } from "./components/score-explainer"
import {
  ANCHORS,
  CHAPTER_ANCHORS,
  CHAPTERS,
  type ChapterId,
  FAQ_ANCHOR,
  READY_ANCHOR,
} from "./lib/chapters"

const EXTRAS: Partial<Record<ChapterId, () => ReactNode>> = {
  post: JdChecklist,
  pool: ScoreExplainer,
  unlock: CreditsExplainer,
  review: ProfileContents,
}

export function EmployerGuidePage({
  reading,
}: {
  reading: readonly Reading[]
}) {
  const links = useAppLinks()
  const { t } = useTranslation("employerGuide")
  const lang = useLocale()
  const active = useActiveSection(ANCHORS)
  const pricing = localePath(lang, PAGES.pricing.path)

  const toc = [
    { items: [{ anchor: READY_ANCHOR, label: t("ready.title") }] },
    {
      title: t("toc.chapters"),
      items: CHAPTERS.map((id) => ({
        anchor: CHAPTER_ANCHORS[id],
        label: t(`chapters.${id}.title`),
      })),
    },
    { items: [{ anchor: FAQ_ANCHOR, label: t("toc.faq") }] },
  ]

  return (
    <>
      <PageHeader
        eyebrow={t("meta.crumb")}
        title={<Trans t={t} i18nKey="title" components={HIGHLIGHT} />}
        description={t("intro")}
        art={<JourneyMap />}
      >
        <GuideMeta
          icon={BookOpenIcon}
          detail={t("readTime")}
          anchor={READY_ANCHOR}
          label={t("ready.title")}
        />
        <HeroActions
          primary={{ label: t("register"), href: links.employerRegister }}
          secondary={{ label: t("pricing"), to: pricing }}
        />
      </PageHeader>
      <KeepReady />
      <Container className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
        <GuideToc label={t("toc.label")} groups={toc} active={active} />
        <div className="flex min-w-0 flex-col gap-14">
          {CHAPTERS.map((id) => {
            const Extra = EXTRAS[id]
            return (
              <Chapter key={id} id={id}>
                {Extra && <Extra />}
              </Chapter>
            )
          })}
          <GuideFaq />
        </div>
      </Container>
      <FurtherReading posts={reading} />
      <CtaBand
        title={t("cta.title")}
        description={t("cta.desc")}
        primary={{ label: t("cta.button"), href: links.employerRegister }}
        secondary={{ label: t("cta.secondary"), to: pricing }}
      />
    </>
  )
}
