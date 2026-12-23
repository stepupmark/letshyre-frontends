import { Trans, useTranslation } from "@workspace/i18n/react"
import { useId } from "react"
import { Link } from "react-router"

import { HIGHLIGHT } from "@/components/highlight"
import { Photo } from "@/components/photo"
import { Section } from "@/components/section"
import { usePagePath } from "@/hooks/use-page-path"

export function Story() {
  const { t } = useTranslation("about")
  const pagePath = usePagePath()
  const id = useId()

  return (
    <Section aria-labelledby={id} className="py-14 sm:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-3 lg:gap-16">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <h2
            id={id}
            className="text-3xl/display sm:text-4xl/display font-semibold tracking-tight text-balance"
          >
            <Trans t={t} i18nKey="story.title" components={HIGHLIGHT} />
          </h2>
          <p className="max-w-prose text-lg text-pretty">{t("story.p1")}</p>
          <p className="max-w-prose text-lg text-pretty">{t("story.p2")}</p>
          <p className="max-w-prose text-lg text-pretty">{t("story.p3")}</p>
        </div>
        <Photo
          name="home/resume-pile"
          alt={t("story.photo")}
          sizes="(min-width: 64rem) 22rem, (min-width: 30rem) 24rem, 100vw"
          className="mx-auto w-full max-w-sm bg-transparent lg:max-w-none"
        />
      </div>
      <section
        aria-labelledby={`${id}-today`}
        className="mt-12 flex flex-col gap-x-8 gap-y-3 rounded-2xl border p-5 sm:p-6 lg:flex-row lg:items-center"
      >
        <h3
          id={`${id}-today`}
          className="shrink-0 text-lg font-semibold tracking-tight"
        >
          {t("today.title")}
        </h3>
        <p className="flex-1 text-pretty text-muted-foreground">
          {t("today.body")}
        </p>
        <Link
          to={pagePath("contact")}
          className="more-link w-fit shrink-0 text-sm"
        >
          {t("today.link")}
        </Link>
      </section>
    </Section>
  )
}
