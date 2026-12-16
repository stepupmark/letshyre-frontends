import type { Locale } from "@workspace/i18n"

import type { PriceSnapshot } from "@/lib/prices"
import type { Translate } from "@/lib/seo/page-meta"
import {
  faqSchema,
  type JsonLd,
  productSchema,
  ref,
  webPageSchema,
} from "@/lib/seo/schema"

export function pricingJsonLd({
  lang,
  t,
  seo,
  path,
  data,
}: {
  lang: Locale
  t: Translate
  seo: Translate
  path: string
  data: { prices?: PriceSnapshot } | undefined
}): JsonLd[] {
  const faq = t("faq.items", { returnObjects: true }) as unknown
  return [
    ...(Array.isArray(faq) ? [faqSchema(faq)] : []),
    ...(data?.prices
      ? [
          productSchema({
            lang,
            description: seo("product.description"),
            prices: data.prices,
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
