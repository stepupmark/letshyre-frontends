import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { useId } from "react"

import { TextLink } from "@/components/cta-links"
import { FaqList } from "@/components/faq-list"
import { PAGES } from "@/lib/pages"
import { Container } from "@/components/section"

export function Faq() {
  const { t } = useTranslation("home")
  const lang = useLocale()
  const titleId = useId()
  const items = t("faq.items", { returnObjects: true })

  return (
    <section
      aria-labelledby={titleId}
      className="border-t py-12 sm:py-20 lg:py-24"
    >
      <Container className="grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:col-span-2 lg:self-start">
          <h2
            id={titleId}
            className="text-3xl font-semibold tracking-tight text-balance wrap-break-word sm:text-5xl"
          >
            <span className="mb-3 block text-sm font-semibold tracking-normal text-brand-text">
              {t("faq.eyebrow")}
            </span>{" "}
            {t("faq.title")} <span className="block">{t("faq.accent")}</span>
          </h2>
          <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
            {t("faq.description")}
          </p>
          <p className="mt-8 text-sm text-muted-foreground">
            {t("faq.contact.title")}{" "}
            <TextLink to={localePath(lang, PAGES.contact.path)}>
              {t("faq.contact.cta")}
            </TextLink>
          </p>
        </div>
        <div className="min-w-0 pb-4 lg:col-span-3">
          <FaqList items={items} />
        </div>
      </Container>
    </section>
  )
}
