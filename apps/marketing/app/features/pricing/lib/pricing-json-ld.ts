import { type Locale, localePath } from "@workspace/i18n"

import { planOffers, type PriceSnapshot } from "@/lib/prices"
import type { Translate } from "@/lib/seo/page-meta"
import {
  faqSchema,
  type JsonLd,
  ref,
  softwareApplicationSchema,
  webPageSchema,
} from "@/lib/seo/schema"
import { absUrl, SITE } from "@/lib/seo/site"

/** The breadcrumb comes from meta.crumb in pageMeta. */
export function pricingJsonLd({
  lang,
  t,
  path,
  data,
}: {
  lang: Locale
  t: Translate
  path: string
  data: { prices?: PriceSnapshot } | undefined
}): JsonLd[] {
  const faq = t("faq.items", { returnObjects: true }) as unknown
  const url = absUrl(localePath(lang, path))
  return [
    ...(Array.isArray(faq) ? [faqSchema(faq)] : []),
    ...(data?.prices
      ? [
          softwareApplicationSchema({
            id: "software",
            name: SITE.name,
            description: t("meta.schemaDescription"),
            os: "Web",
            url,
            offers: planOffers(data.prices, url),
          }),
        ]
      : []),
    webPageSchema({
      lang,
      path,
      name: t("meta.name"),
      description: t("meta.schemaDescription"),
      about: data?.prices ? ref("software") : ref("organization"),
    }),
  ]
}
