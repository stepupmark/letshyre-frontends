import { localePath } from "@workspace/i18n"
import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { BookOpenIcon } from "lucide-react"
import type { ReactNode } from "react"

import { FurtherReading, type Reading } from "@/components/further-reading"
import { CtaBand, HeroActions } from "@/components/cta-band"
import { ChapterLinks, ChapterToc } from "@/components/guide/guide-toc"
import { GuideMeta } from "@/components/guide/guide-meta"
import { HIGHLIGHT } from "@/components/highlight"
import { Container, PageHeader } from "@/components/section"
import { useAppLinks } from "@/hooks/use-app-links"
import { PAGES } from "@/lib/pages"

import { Chapter } from "./components/chapter"
import { CreditsExplainer } from "./components/credits-explainer"
import { GuideFaq } from "./components/guide-faq"
import { JdChecklist } from "./components/jd-checklist"
import { KeepReady } from "./components/keep-ready"
import { ProfileContents } from "./components/profile-contents"
import { ScoreExplainer } from "./components/score-explainer"
import {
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
  const sections = toc.flatMap((group) => group.items)

  return (
    <>
      <PageHeader
        variant="guide"
        eyebrow={t("meta.crumb")}
        title={<Trans t={t} i18nKey="title" components={HIGHLIGHT} />}
        description={t("intro")}
      >
        <GuideMeta
          centered
          icon={BookOpenIcon}
          detail={t("readTime")}
          anchor={READY_ANCHOR}
          label={t("beforeStart")}
        />
        <HeroActions
          variant="guide"
          primary={{ label: t("register"), href: links.employerRegister }}
          secondary={{ label: t("pricing"), to: pricing }}
        />
      </PageHeader>
      <KeepReady />
      <Container className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
        <ChapterToc
          label={t("toc.label")}
          groups={toc}
          backToTop={t("toc.backToTop")}
        />
        <div className="flex min-w-0 flex-col gap-10 sm:gap-14 max-lg:**:[[id]]:scroll-mt-12">
          {CHAPTERS.map((id, index) => {
            const Extra = EXTRAS[id]
            return (
              <Chapter key={id} id={id}>
                {Extra && <Extra />}
                <ChapterLinks
                  previous={sections[index]}
                  next={sections[index + 2]}
                  previousLabel={t("toc.previous")}
                  nextLabel={t("toc.next")}
                />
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
