import { DEFAULT_LOCALE, type Locale, localePath } from "@workspace/i18n"

export interface SitemapPage {
  /** Relative to the locale: "" or "/pricing". */
  path: string
  locales: readonly Locale[]
  lastmod: (lang: Locale) => string
}

const xml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

export function renderSitemap(site: string, pages: SitemapPage[]): string {
  const url = (lang: Locale, path: string) => xml(site + localePath(lang, path))

  const entries = pages.flatMap(({ path, locales, lastmod }) => {
    const alternates = [
      ...locales.map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(l, path)}"/>`
      ),
      ...(locales.includes(DEFAULT_LOCALE)
        ? [
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(DEFAULT_LOCALE, path)}"/>`,
          ]
        : []),
    ]
    return locales.map((lang) =>
      [
        "  <url>",
        `    <loc>${url(lang, path)}</loc>`,
        ...alternates,
        `    <lastmod>${lastmod(lang)}</lastmod>`,
        "  </url>",
      ].join("\n")
    )
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`
}

interface BlogRouteLike {
  path: string
  kind: string
  lang: Locale
  locales: Locale[]
}

/** Blog pages, one entry per path: the glossary and its terms, or everything else. */
export function blogSitemapPages<R extends BlogRouteLike>(
  routes: readonly R[],
  glossary: boolean,
  lastmod: (route: R | undefined) => string
): SitemapPage[] {
  return [...new Set(routes.map((route) => route.path))]
    .map((path) => routes.filter((route) => route.path === path))
    .filter(
      ([first]) =>
        (first?.kind === "glossary" || first?.kind === "term") === glossary
    )
    .map((byLang) => ({
      path: byLang[0]?.path ?? "",
      locales: byLang[0]?.locales ?? [],
      lastmod: (lang: Locale) =>
        lastmod(byLang.find((route) => route.lang === lang)),
    }))
}

/** The newest lastmod across the pages, for their sitemap's entry in the index. */
export const newestOf = (pages: readonly SitemapPage[]): string =>
  pages
    .flatMap(({ locales, lastmod }) => locales.map(lastmod))
    .reduce((a, b) => (b > a ? b : a), "")

/** sitemap.xml, pointing at one sitemap per kind of page so each can be watched on its own. */
export function renderSitemapIndex(
  site: string,
  sitemaps: readonly { file: string; lastmod: string }[]
): string {
  const entries = sitemaps.map(
    ({ file, lastmod }) =>
      `  <sitemap>
    <loc>${xml(`${site}/${file}`)}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`
  )
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</sitemapindex>
`
}

// Named so the policy is on record and each group can be changed on its own (ADR 0020).
// A crawler that matches a named group ignores the `*` group.
const AI_CRAWLERS: Record<
  "answers" | "training",
  { allow: boolean; agents: readonly string[] }
> = {
  // fetch pages to answer or cite them in AI search and chat
  answers: {
    allow: true,
    agents: [
      "OAI-SearchBot",
      "ChatGPT-User",
      "PerplexityBot",
      "Perplexity-User",
      "Claude-SearchBot",
      "Claude-User",
      "DuckAssistBot",
      "MistralAI-User",
      "Amazonbot",
      "Meta-ExternalFetcher",
      "Google-CloudVertexBot",
    ],
  },
  // collect text to train models
  training: {
    allow: true,
    agents: [
      "GPTBot",
      "ClaudeBot",
      "Google-Extended",
      "Applebot-Extended",
      "CCBot",
      "Meta-ExternalAgent",
      "Bytespider",
    ],
  },
}

// a noindex build still lets crawlers in: a page they can't fetch can't tell them it's noindex
export function renderRobots(site: string, indexable: boolean): string {
  if (!indexable) return "User-agent: *\nAllow: /\n"
  const groups = Object.values(AI_CRAWLERS).map(({ allow, agents }) =>
    [
      ...agents.map((agent) => `User-agent: ${agent}`),
      allow ? "Allow: /" : "Disallow: /",
    ].join("\n")
  )
  return `${["User-agent: *\nAllow: /", ...groups].join("\n\n")}\n\nSitemap: ${site}/sitemap.xml\n`
}
