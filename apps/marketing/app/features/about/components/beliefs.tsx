import { useTranslation } from "@workspace/i18n/react"
import { useId } from "react"

import { Section } from "@/components/section"

const PROMISES = ["free", "private"] as const

export function Beliefs() {
  const { t } = useTranslation("about")
  const headingId = useId()

  return (
    <Section aria-labelledby={headingId} className="border-t py-14 sm:py-20">
      <h2 id={headingId} className="text-sm font-semibold text-brand-text">
        {t("beliefs.title")}
      </h2>
      <div className="mt-4 flex flex-col gap-4">
        <h3 className="text-4xl/display sm:text-6xl/display max-w-4xl font-semibold tracking-tight text-balance">
          {t("beliefs.items.people.title")}
        </h3>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          {t("beliefs.items.people.body")}
        </p>
      </div>
      <ul className="mt-12 grid gap-8 border-t pt-8 md:grid-cols-2 md:gap-16">
        {PROMISES.map((id) => (
          <li key={id} className="flex flex-col gap-2">
            <h3 className="text-xl font-semibold tracking-tight text-balance">
              {t(`beliefs.items.${id}.title`)}
            </h3>
            <p className="text-pretty text-muted-foreground">
              {t(`beliefs.items.${id}.body`)}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
