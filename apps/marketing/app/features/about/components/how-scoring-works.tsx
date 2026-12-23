import { useFormat, useTranslation } from "@workspace/i18n/react"
import { type ReactNode, useId } from "react"
import { Link } from "react-router"

import { Section, SectionHeader } from "@/components/section"
import { usePagePath } from "@/hooks/use-page-path"

import { StepArt } from "./art/step-art"
import { SampleScorecard } from "./sample-scorecard"

const STEPS: {
  id: "interview" | "score" | "unlock"
  art: ReactNode
  link?: "interview" | "pricing"
}[] = [
  { id: "interview", art: <StepArt id="interview" />, link: "interview" },
  { id: "score", art: <SampleScorecard /> },
  { id: "unlock", art: <StepArt id="unlock" />, link: "pricing" },
]

export function HowScoringWorks() {
  const { t } = useTranslation("about")
  const format = useFormat()
  const pagePath = usePagePath()
  const headingId = useId()

  return (
    <Section aria-labelledby={headingId} className="border-t py-14 sm:py-20">
      <SectionHeader id={headingId} title={t("how.title")} />
      <ol className="mt-10 grid gap-12 lg:grid-cols-3 lg:gap-6">
        {STEPS.map(({ id, art, link }, i) => (
          <li
            key={id}
            className="group/step reveal flex flex-col gap-5 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:items-center sm:max-lg:gap-x-8"
          >
            <div
              aria-hidden
              className="flex items-center gap-4 sm:max-lg:col-span-2"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-muted text-sm font-semibold text-brand-text tabular-nums">
                {format.number(i + 1)}
              </span>
              {i < STEPS.length - 1 && (
                <span className="h-px flex-1 bg-border max-lg:hidden" />
              )}
            </div>
            <div className="grid h-48 place-items-center rounded-2xl border bg-muted/40 px-4">
              {art}
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-semibold tracking-tight">
                {t(`how.steps.${id}.title`)}
              </h3>
              <p className="text-pretty text-muted-foreground">
                {t(`how.steps.${id}.body`)}
              </p>
              {link && (
                <Link
                  to={pagePath(link)}
                  className="more-link w-fit pt-1 text-sm"
                >
                  {t(`how.links.${link}`)}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
