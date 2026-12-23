import { LOCALES, type Locale, localePath } from "@workspace/i18n"

import type { Author } from "../blog/authors"
import { COMPANY } from "../company"
import { isReviewed, PAGES } from "../pages"
import { planOffers, type PriceSnapshot } from "../prices"
import { absUrl, SITE } from "./site"

export type JsonLd = Record<string, unknown>

export const organizationSchema = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  legalName: COMPANY.legalName,
  description: SITE.description,
  foundingDate: COMPANY.founded,
  founder: person(COMPANY.founder),
  address: {
    "@type": "PostalAddress",
    streetAddress: COMPANY.street,
    addressLocality: COMPANY.city,
    addressRegion: COMPANY.region,
    postalCode: COMPANY.postalCode,
    addressCountry: "IN",
  },
  telephone: COMPANY.phone.value,
  url: `${SITE.url}/`,
  logo: absUrl("/icon-512.png"),
  sameAs: SITE.sameAs,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Customer Support",
    email: SITE.email,
    url: absUrl("/en/contact"),
  },
})

export const websiteSchema = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  name: SITE.name,
  alternateName: [SITE.domain, "Lets Hyre"],
  url: `${SITE.url}/`,
  // only the locales search can index (ADR 0007)
  inLanguage: LOCALES.filter(isReviewed),
  publisher: { "@id": `${SITE.url}/#organization` },
})

const person = (who: Author): JsonLd => ({
  "@type": "Person",
  name: who.name,
  jobTitle: who.jobTitle,
  ...(who.url ? { url: who.url, sameAs: [who.url] } : {}),
})

/** A node on another part of the graph, by `@id`. */
export const ref = (fragment: string) => ({ "@id": `${SITE.url}/#${fragment}` })

export function webPageSchema({
  type = "WebPage",
  lang,
  path,
  name,
  description,
  dateModified,
  about,
  mainEntity,
  reviewedBy,
  image,
  breadcrumb,
}: {
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage"
  lang: Locale
  path: string
  name: string
  description: string
  dateModified?: string
  /** What the page is about, by `ref()`; it must be defined on the same page. */
  about?: JsonLd
  mainEntity?: JsonLd
  /** Who checked the page's facts; Google reads it from the WebPage, not the article. */
  reviewedBy?: Author
  /** The page's share image, by its built path. */
  image?: string
  /** The page's BreadcrumbList, by `ref()`; it must be defined on the same page. */
  breadcrumb?: JsonLd
}): JsonLd {
  const url = absUrl(localePath(lang, path))
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: { "@id": `${SITE.url}/#organization` },
    inLanguage: lang,
    ...(dateModified ? { dateModified } : {}),
    ...(about ? { about } : {}),
    ...(mainEntity ? { mainEntity } : {}),
    ...(reviewedBy ? { reviewedBy: person(reviewedBy) } : {}),
    ...(image
      ? { primaryImageOfPage: { "@type": "ImageObject", url: absUrl(image) } }
      : {}),
    ...(breadcrumb ? { breadcrumb } : {}),
  }
}

/** The posts a blog listing shows, in order, for a CollectionPage's `mainEntity`. */
export const postListSchema = (
  lang: Locale,
  posts: readonly { path: string; name: string }[]
): JsonLd => ({
  "@type": "ItemList",
  itemListElement: posts.map((post, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: absUrl(localePath(lang, post.path)),
    name: post.name,
  })),
})

export function blogPostingSchema({
  lang,
  path,
  headline,
  description,
  datePublished,
  dateModified,
  image = "/og/default.jpg",
  author,
}: {
  lang: Locale
  path: string
  headline: string
  description: string
  datePublished: string
  dateModified: string
  image?: string
  author?: Author
}): JsonLd {
  const url = absUrl(localePath(lang, path))
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    headline,
    description,
    datePublished,
    dateModified,
    inLanguage: lang,
    image: absUrl(image),
    // unsigned posts are the team's, so the organization is their author (ADR 0021)
    author: author ? person(author) : { "@id": `${SITE.url}/#organization` },
    publisher: { "@id": `${SITE.url}/#organization` },
    isPartOf: { "@id": `${SITE.url}/#website` },
  }
}

/** Home is prepended. Paths are relative to the locale. */
export const breadcrumbSchema = (
  lang: Locale,
  homeName: string,
  trail: { name: string; path: string }[]
): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": `${absUrl(localePath(lang, trail.at(-1)?.path ?? ""))}#breadcrumb`,
  itemListElement: [{ name: homeName, path: "" }, ...trail].map((crumb, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: crumb.name,
    item: absUrl(localePath(lang, crumb.path)),
  })),
})

const stripTags = (text: string) => text.replace(/<[^>]+>/g, "")

interface FaqItem {
  q: string
  a: string
}

const isFaqItem = (item: unknown): item is FaqItem =>
  typeof item === "object" &&
  item !== null &&
  typeof (item as FaqItem).q === "string" &&
  typeof (item as FaqItem).a === "string"

// checked by hand: zod here would load on every page
function faqItems(items: unknown): FaqItem[] {
  const list: unknown[] = Array.isArray(items)
    ? items
    : typeof items === "object" && items !== null
      ? Object.values(items)
      : []
  if (!list.length || !list.every(isFaqItem))
    throw new Error("faq.items: expected a list of { q, a }")
  return list
}

/** Takes `faq.items` as i18next returns it, a list or a keyed object; fails the build if malformed. */
export const faqSchema = (items: unknown): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems(items).map((item) => ({
    "@type": "Question",
    name: stripTags(item.q),
    acceptedAnswer: { "@type": "Answer", text: stripTags(item.a) },
  })),
})

export const softwareApplicationSchema = ({
  id,
  name,
  description,
  os,
  url,
  downloadUrl,
  offers = { "@type": "Offer", price: "0", priceCurrency: "INR" },
}: {
  /** Fragment for its `@id`, so pages can point at it. */
  id: string
  name: string
  description: string
  os: string
  url: string
  downloadUrl?: string
  /** Free unless given. */
  offers?: JsonLd | JsonLd[]
}): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  ...ref(id),
  name,
  description,
  operatingSystem: os,
  applicationCategory: "BusinessApplication",
  url,
  ...(downloadUrl && { downloadUrl }),
  offers,
  publisher: { "@id": `${SITE.url}/#organization` },
})

/** The web product. Every page that includes it builds the same node, so engines see one set of facts. */
export const productSchema = ({
  lang,
  description,
  prices,
}: {
  lang: Locale
  description: string
  prices?: PriceSnapshot
}): JsonLd =>
  softwareApplicationSchema({
    id: "software",
    name: SITE.name,
    description,
    os: "Web",
    url: absUrl(localePath(lang, PAGES.home.path)),
    ...(prices && {
      offers: planOffers(prices, absUrl(localePath(lang, PAGES.pricing.path))),
    }),
  })
