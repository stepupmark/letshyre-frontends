import { PAGES } from "../app/lib/pages.ts"

const marketingPaths: string[] = [
  PAGES.home.path,
  PAGES.download.path,
  PAGES.pricing.path,
  PAGES.about.path,
  PAGES.candidateGuide.path,
  PAGES.employerGuide.path,
]

export function prioritizeEntry(html: string, path: string) {
  if (!marketingPaths.includes(path)) return html

  // On mobile, preload the entry and let imports fetch its dependencies.
  return html.replace(
    /<link rel="modulepreload" href="(?!\/assets\/entry\.client-)[^"]+"(?! media=)/g,
    '$& media="(min-width: 64rem)"'
  )
}

const decode = (s: string) =>
  s
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")

const first = (html: string, re: RegExp) => decode(re.exec(html)?.[1] ?? "")

export const titleOf = (html: string) => first(html, /<title>([^<]*)<\/title>/)

export const metaOf = (html: string, key: string) =>
  first(
    html,
    new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`, "i")
  )

export const canonicalOf = (html: string) =>
  first(html, /<link rel="canonical" href="([^"]*)"/)

export const alternatesOf = (html: string): Map<string, string> =>
  new Map(
    [
      ...html.matchAll(
        /<link rel="alternate" hrefLang="([^"]+)" href="([^"]*)"/g
      ),
    ].map((m) => [m[1] ?? "", decode(m[2] ?? "")])
  )

export const jsonLdOf = (html: string): string[] =>
  [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    ),
  ].map((m) => m[1] ?? "")

export const h1Count = (html: string) => (html.match(/<h1[\s>]/g) ?? []).length

/** Same-site `<a>` targets, without query or fragment. */
export const internalLinksOf = (html: string): string[] => [
  ...new Set(
    [...html.matchAll(/<a [^>]*href="(\/(?!\/)[^"?#]*)/g)].map(
      (m) => m[1] ?? ""
    )
  ),
]

export const htmlLangOf = (html: string) =>
  first(html, /<html [^>]*lang="([^"]*)"/)
