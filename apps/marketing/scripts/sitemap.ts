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
