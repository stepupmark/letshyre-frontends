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

export function homeJsonLd({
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
    productSchema({
      lang,
      description: seo("product.description"),
      prices: data?.prices,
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
