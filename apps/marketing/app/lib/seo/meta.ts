import {
  DEFAULT_LOCALE,
  type Locale,
  localePath,
  OG_LOCALE,
} from "@workspace/i18n"
import type { MetaDescriptor } from "react-router"

import { feedPath } from "../blog/paths"
import { env } from "../env"
import { isReviewed, listedLocales } from "../pages"
import { type JsonLd, organizationSchema, websiteSchema } from "./schema"
import { absUrl, SITE } from "./site"

interface MetaInput {
  lang: Locale
  /** Relative to the locale: "" or "/pricing". */
  path: string
  title: string
  description: string
  /** Locales the page is published in; hreflang names the reviewed ones. */
  locales: readonly Locale[]
  og?: string
  /** A share image by its built path, in place of `/og/<og>.jpg`; same 1024 × 535 size. */
  image?: string
  jsonLd?: JsonLd[]
  robots?: string
  article?: { published: string; modified: string }
}

export function buildMeta({
  lang,
  path,
  title,
  description,
  locales: published,
  og = "default",
  image: imagePath = `/og/${og}.jpg`,
  jsonLd = [],
  robots = env.VITE_INDEXABLE && isReviewed(lang)
    ? "index, follow"
    : "noindex, nofollow",
  article,
}: MetaInput): MetaDescriptor[] {
  const url = absUrl(localePath(lang, path))
  const locales = listedLocales(lang, published)
  const image = absUrl(imagePath)
  // the share card already names the site (og:site_name), so its title drops the domain suffix
  const suffix = ` | ${SITE.domain}`
  const shareTitle = title.endsWith(suffix)
    ? title.slice(0, -suffix.length)
    : title
  // every share image is the logo over the page's headline
  const alt = `${shareTitle} (${SITE.name})`

  return [
    { title },
    { name: "description", content: description },
    {
      name: "robots",
      content: `${robots}, max-image-preview:large, max-snippet:-1, max-video-preview:-1`,
    },
    { tagName: "link", rel: "canonical", href: url },
    ...locales.map((l) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: l,
      href: absUrl(localePath(l, path)),
    })),
    ...(locales.includes(DEFAULT_LOCALE)
      ? [
          {
            tagName: "link",
            rel: "alternate",
            hrefLang: "x-default",
            href: absUrl(localePath(DEFAULT_LOCALE, path)),
          },
        ]
      : []),

    { property: "og:type", content: article ? "article" : "website" },
    ...(article
      ? [
          { property: "article:published_time", content: article.published },
          { property: "article:modified_time", content: article.modified },
        ]
      : []),
    { property: "og:site_name", content: SITE.name },
    { property: "og:title", content: shareTitle },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1024" },
    { property: "og:image:height", content: "535" },
    { property: "og:image:alt", content: alt },
    { property: "og:locale", content: OG_LOCALE[lang] },
    ...locales
      .filter((l) => l !== lang)
      .map((l) => ({ property: "og:locale:alternate", content: OG_LOCALE[l] })),

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: SITE.twitter },
    { name: "twitter:title", content: shareTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: alt },

    // webPageSchema points at these by @id, which only resolves on the same page
    ...[organizationSchema(), websiteSchema(), ...jsonLd].map((schema) => ({
      "script:ld+json": schema,
    })),
  ]
}

export const feedLink = (
  lang: Locale,
  title: string,
  path = feedPath
): MetaDescriptor => ({
  tagName: "link",
  rel: "alternate",
  type: "application/rss+xml",
  title,
  href: absUrl(localePath(lang, path)),
})
