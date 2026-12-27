import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Link } from "react-router"

import { FaqDisclosure } from "@/components/faq-disclosure"
import { PAGES } from "@/lib/pages"

import { DownloadSection } from "./download-section"

export function DownloadFaq() {
  const { t } = useTranslation(["download", "common"])
  const lang = useLocale()
  const items = t("faq.items", { returnObjects: true })

  return (
    <DownloadSection
      title={t("faq.title")}
      aside={
        <p className="text-base/6 text-pretty text-muted-foreground">
          {t("common:support.body")}{" "}
          <Link
            to={localePath(lang, PAGES.contact.path)}
            className="text-link inline-block"
          >
            {t("common:support.contact")}
          </Link>
        </p>
      }
    >
      <div className="border-t">
        {items.map((item) => (
          <FaqDisclosure key={item.q} question={item.q} className="border-b">
            {item.a}
          </FaqDisclosure>
        ))}
      </div>
    </DownloadSection>
  )
}
