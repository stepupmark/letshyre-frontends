import { localePath } from "@workspace/i18n"
import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { DownloadIcon, LaptopIcon } from "lucide-react"

import { HeroActions } from "@/components/cta-band"
import { GuideMeta } from "@/components/guide/guide-meta"
import { HIGHLIGHT } from "@/components/highlight"
import { Container, PageHeader } from "@/components/section"
import { useActiveSection } from "@/hooks/use-active-section"
import { useAppLinks } from "@/hooks/use-app-links"
import { PAGES } from "@/lib/pages"

import { GuidePath } from "./components/art/guide-path"
import { BeforeYouStart } from "./components/before-you-start"
import { InterviewCta } from "./components/interview-cta"
import { InterviewPrivacy } from "./components/interview-privacy"
import { InterviewSteps } from "./components/interview-steps"
import { InterviewToc } from "./components/interview-toc"
import { ANCHORS, REQUIREMENTS_ANCHOR } from "./lib/sections"

export function InterviewPage() {
  const links = useAppLinks()
  const { t } = useTranslation("interview")
  const lang = useLocale()
  const active = useActiveSection(ANCHORS)

  return (
    <>
      <PageHeader
        eyebrow={t("meta.crumb")}
        title={<Trans t={t} i18nKey="title" components={HIGHLIGHT} />}
        description={t("intro")}
        art={<GuidePath />}
      >
        <GuideMeta
          icon={LaptopIcon}
          detail={t("requirements.items.computer.title")}
          anchor={REQUIREMENTS_ANCHOR}
          label={t("requirements.title")}
        />
        <HeroActions
          primary={{
            label: (
              <>
                <DownloadIcon aria-hidden />
                {t("cta.button")}
              </>
            ),
            to: localePath(lang, PAGES.download.path),
          }}
          secondary={{
            label: t("cta.secondary"),
            href: links.candidateRegister,
          }}
        />
      </PageHeader>
      <BeforeYouStart />
      <Container className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
        <InterviewToc active={active} />
        <div className="flex min-w-0 flex-col gap-14">
          <InterviewSteps active={active} />
          <InterviewPrivacy />
        </div>
      </Container>
      <InterviewCta />
    </>
  )
}
