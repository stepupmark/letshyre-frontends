import { useTranslation } from "@workspace/i18n/react"
import { ArrowDownIcon, LockIcon } from "lucide-react"
import { useId } from "react"

import { ScoreRing } from "@/components/art/score-ring"
import { Container } from "@/components/section"

import { AudienceCtas } from "./audience-ctas"

export function Hero() {
  const titleId = useId()
  const { t } = useTranslation("home")

  return (
    <section aria-labelledby={titleId}>
      <Container className="grid grid-cols-1 items-center gap-8 py-9 sm:gap-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div data-watch="hero" className="max-lg:text-center">
          <p className="text-sm font-semibold text-brand-text">
            {t("hero.eyebrow")}
          </p>
          <h1
            id={titleId}
            className="mt-4 text-4xl font-semibold tracking-tight text-balance wrap-anywhere sm:text-6xl"
          >
            {t("hero.title")}{" "}
            <span className="block text-brand-text">{t("hero.accent")}</span>
          </h1>
          <p className="mt-5 max-w-lg text-base/7 text-pretty text-muted-foreground max-lg:mx-auto sm:text-lg/7">
            {t("hero.description")}
          </p>
          <AudienceCtas className="mt-7 max-lg:justify-center max-sm:w-full max-sm:flex-col max-sm:items-stretch" />
          <p className="mt-3 text-sm text-pretty text-muted-foreground">
            {t("hero.reassurance")}
          </p>
          <a
            href="#pricing"
            className="more-link mt-2 inline-flex min-h-11 items-center gap-2 text-sm"
          >
            <span className="sr-only">{t("hero.skip")} </span>
            {t("pricing.more")}
            <ArrowDownIcon aria-hidden className="size-4" />
          </a>
        </div>
        <MatchPreview />
      </Container>
    </section>
  )
}

function MatchPreview() {
  const { t } = useTranslation("home")
  const rows = t("journey.cards.insights.rows", { returnObjects: true })

  return (
    <figure
      data-nosnippet
      className="mx-auto w-full max-w-lg rounded-3xl bg-brand-muted p-2.5 wrap-anywhere sm:p-5"
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3 pt-2 pb-4 text-sm font-semibold text-brand-text">
        {t("journey.cards.insights.kicker")}
        <span className="rounded-full bg-background px-3 py-1 text-xs font-medium">
          {t("hero.sample")}
        </span>
      </figcaption>
      <div className="rounded-2xl border bg-background p-4 sm:p-7">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-brand-text">
              {t("journey.cards.shortlist.match")}
            </p>
            <p className="mt-1 text-lg font-semibold tracking-tight sm:text-2xl">
              {t("journey.cards.unlock.name")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("journey.cards.unlock.role")}
            </p>
          </div>
          <bdi dir="ltr">
            <ScoreRing
              score={Number(t("journey.cards.insights.score"))}
              caption={t("journey.cards.insights.outOf")}
              className="sm:size-24"
            />
          </bdi>
        </div>
        <ul className="my-5 grid gap-4 border-y py-5 sm:my-6 sm:py-6">
          {rows.map(({ label, score }) => (
            <li
              key={label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 text-sm"
            >
              <span>{label}</span>
              <span className="font-semibold tabular-nums">{score}</span>
              <span
                aria-hidden
                className="col-span-full h-1.5 rounded-full bg-muted"
              >
                <span
                  className="block h-full rounded-full bg-brand"
                  style={{ width: `${score}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <LockIcon aria-hidden className="size-4 shrink-0" />
          {t("journey.cards.insights.locked")}
        </p>
      </div>
    </figure>
  )
}
