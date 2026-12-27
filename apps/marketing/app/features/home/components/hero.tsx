import { useTranslation } from "@workspace/i18n/react"
import { ArrowDownIcon } from "lucide-react"
import { useId } from "react"

import { Container } from "@/components/section"

import { AudienceCtas } from "./audience-ctas"
import { Shortlist } from "./shortlist"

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
        <Shortlist />
      </Container>
    </section>
  )
}
