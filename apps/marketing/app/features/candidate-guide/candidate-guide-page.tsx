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
import { DayRequirements } from "./components/day-requirements"
import { GuideFaq } from "./components/guide-faq"
import { KeepReady } from "./components/keep-ready"
import { ProctoringRules } from "./components/proctoring-rules"
import {
  CHAPTER_ANCHORS,
  CHAPTERS,
  type ChapterId,
  FAQ_ANCHOR,
  PHASES,
  READY_ANCHOR,
} from "./lib/chapters"

const EXTRAS: Partial<Record<ChapterId, () => ReactNode>> = {
  app: DayRequirements,
  interview: ProctoringRules,
}

export function CandidateGuidePage({
  reading,
}: {
  reading: readonly Reading[]
}) {
  const links = useAppLinks()
  const { t } = useTranslation("candidateGuide")
  const lang = useLocale()
  const download = localePath(lang, PAGES.download.path)

  const toc = [
    { items: [{ anchor: READY_ANCHOR, label: t("ready.title") }] },
    ...PHASES.map((phase) => ({
      title: t(`phases.${phase.id}`),
      items: phase.chapters.map((id) => ({
        anchor: CHAPTER_ANCHORS[id],
        label: t(`chapters.${id}.title`),
      })),
    })),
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
          primary={{ label: t("register"), href: links.candidateRegister }}
          secondary={{ label: t("download"), to: download }}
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
        primary={{ label: t("cta.button"), href: links.candidateRegister }}
        secondary={{ label: t("cta.secondary"), to: download }}
      />
    </>
  )
}
