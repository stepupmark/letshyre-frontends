import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { Link } from "react-router"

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
      <Accordion className="border-t">
        {items.map((item) => (
          <AccordionItem key={item.q} className="border-b">
            <AccordionTrigger className="min-w-0 gap-3 py-4 text-base wrap-anywhere hover:no-underline">
              {item.q}
            </AccordionTrigger>
            <AccordionContent
              keepMounted
              className="max-w-prose pb-4 text-base/6 text-pretty wrap-anywhere text-muted-foreground"
            >
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </DownloadSection>
  )
}
