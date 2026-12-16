// Node loads this through react-router.config.ts, so no Vite-only imports.

export interface PageDef {
  path: string
  namespaces: readonly string[]
  og: string
}

export const PAGES = {
  home: { path: "", namespaces: ["home"], og: "home" },
  pricing: { path: "/pricing", namespaces: ["pricing"], og: "pricing" },
  interview: {
    path: "/interview-guide",
    namespaces: ["interview"],
    og: "interview-guide",
  },
  employerGuide: {
    path: "/employer-guide",
    namespaces: ["employerGuide"],
    og: "employer-guide",
  },
  candidateGuide: {
    path: "/candidate-guide",
    namespaces: ["candidateGuide"],
    og: "candidate-guide",
  },
  download: { path: "/download", namespaces: ["download"], og: "download" },
  contact: { path: "/contact", namespaces: ["contact"], og: "contact" },
  about: { path: "/about", namespaces: ["about"], og: "about" },
  blog: { path: "/blogs", namespaces: ["blog"], og: "default" },
  terms: { path: "/terms", namespaces: ["legalTerms"], og: "terms" },
  privacy: {
    path: "/privacy-policy",
    namespaces: ["legalPolicy"],
    og: "privacy-policy",
  },
  refund: {
    path: "/refund-policy",
    namespaces: ["legalRefund"],
    og: "refund-policy",
  },
} as const satisfies Record<string, PageDef>

export type PageId = keyof typeof PAGES

/** Blog posts a page points readers to; each shows once it's published in the page's locale. */
export const FURTHER_READING: Partial<Record<PageId, readonly string[]>> = {
  pricing: [
    "credits-vs-subscription",
    "before-you-unlock",
    "cost-of-a-slow-hire",
  ],
  employerGuide: [
    "before-you-unlock",
    "watch-the-recording",
    "job-description-skills",
  ],
  candidateGuide: [
    "first-ai-interview",
    "talk-about-your-work",
    "resume-after-ai",
  ],
}

/** A retiring page and its successor. Each locale drops the old page once the successor ships there. */
export const REPLACED_BY: Partial<Record<PageId, PageId>> = {
  interview: "candidateGuide",
}

/** Never indexed or in the sitemap: retiring pages, which 404 once replaced. */
export const UNLISTED_PAGES: readonly PageId[] = ["interview"]

/**
 * Locales whose translations a person has reviewed (ADR 0007). Others are published for readers
 * but noindex, and left out of hreflang and the sitemap.
 */
const REVIEWED_LOCALES: readonly string[] = ["en"]

export const isReviewed = (lang: string) => REVIEWED_LOCALES.includes(lang)

/** The locales a page in `lang` names in hreflang: the reviewed ones, or none from an unreviewed page. */
export const listedLocales = <L extends string>(
  lang: L,
  published: readonly L[]
): L[] => (isReviewed(lang) ? published.filter(isReviewed) : [])

/** Drops each retiring page from the locales its successor already ships in. */
export function withoutReplaced<L>(ready: Map<PageId, L[]>): Map<PageId, L[]> {
  return new Map(
    [...ready].map(([id, locales]) => {
      const next = REPLACED_BY[id]
      const taken = next ? (ready.get(next) ?? []) : []
      return [id, locales.filter((lang) => !taken.includes(lang))]
    })
  )
}

export const LAYOUT_NAMESPACES = ["common", "seo"] as const

export const pageNamespaces = (id: PageId): string[] => [
  ...LAYOUT_NAMESPACES,
  ...PAGES[id].namespaces,
]
