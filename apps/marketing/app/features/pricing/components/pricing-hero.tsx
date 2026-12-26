import { Trans, useTranslation } from "@workspace/i18n/react"
import { CheckIcon } from "lucide-react"

import { HIGHLIGHT } from "@/components/highlight"
import { Container } from "@/components/section"

export function PricingHero() {
  const { t } = useTranslation("pricing")
  const items = t("hero.items", { returnObjects: true })

  return (
    <header>
      <Container className="grid items-center gap-6 pt-8 sm:pt-12 lg:grid-cols-[2fr_1fr] lg:gap-12">
        <div className="flex flex-col items-start gap-4">
          <p className="text-sm font-semibold text-brand-text">
            {t("hero.eyebrow")}
          </p>
          <h1 className="text-4xl/display sm:text-5xl/display font-semibold tracking-tight text-balance wrap-anywhere">
            <Trans t={t} i18nKey="hero.title" components={HIGHLIGHT} />
          </h1>
          <p className="text-lg/7 text-pretty text-muted-foreground">
            {t("hero.body")}
          </p>
          <a href="#compare-plans" className="text-link font-medium">
            {t("compare.title")}
          </a>
        </div>
        <div className="rounded-xl bg-brand-muted p-5 sm:p-6">
          <p className="font-semibold">{t("hero.includes")}</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {items.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <CheckIcon aria-hidden className="size-4 shrink-0 text-brand" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </header>
  )
}
