import { type Locale, localePath } from "@workspace/i18n"

import { aggregateOffer, type PriceSnapshot } from "@/lib/prices"
import type { Translate } from "@/lib/seo/page-meta"
import {
  faqSchema,
  type JsonLd,
  ref,
  softwareApplicationSchema,
  webPageSchema,
} from "@/lib/seo/schema"
import { absUrl } from "@/lib/seo/site"

export function homeJsonLd({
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
  return [
    softwareApplicationSchema({
      id: "software",
      name: t("meta.name"),
      description: t("meta.schemaDescription"),
      os: "Web",
      url: absUrl(localePath(lang, path)),
      ...(data?.prices && { offers: aggregateOffer(data.prices) }),
    }),
    ...(Array.isArray(faq) ? [faqSchema(faq)] : []),
    webPageSchema({
      lang,
      path,
      name: t("meta.title"),
      description: t("meta.description"),
      about: ref("software"),
    }),
  ]
}
