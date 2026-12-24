import { Trans, useTranslation } from "@workspace/i18n/react"
import { useId } from "react"
import { Link } from "react-router"

import { Section, SectionHeader } from "@/components/section"
import { usePagePath } from "@/hooks/use-page-path"

export function Story() {
  const { t } = useTranslation("about")
  const pagePath = usePagePath()
  const id = useId()

  return (
    <Section aria-labelledby={id} className="py-10 sm:py-14">
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-16">
        <SectionHeader id={id} title={t("story.title")} />
        <div className="flex max-w-3xl flex-col gap-4 text-pretty lg:col-span-2">
          <p className="text-xl font-medium">{t("story.p1")}</p>
          <p className="text-lg">{t("story.p2")}</p>
          <p className="text-muted-foreground">
            <Trans
              t={t}
              i18nKey="story.today"
              components={{
                contact: (
                  <Link to={pagePath("contact")} className="text-link" />
                ),
              }}
            />
          </p>
        </div>
      </div>
    </Section>
  )
}
