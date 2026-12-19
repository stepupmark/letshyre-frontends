import { DEFAULT_LOCALE, type Locale, localePath } from "@workspace/i18n"

import {
  alternatesOf,
  canonicalOf,
  h1Count,
  htmlLangOf,
  internalLinksOf,
  jsonLdOf,
  metaOf,
  titleOf,
} from "./html.ts"

export interface SeoPage {
  lang: Locale
  path: string
  locales: readonly Locale[]
  html: string
}

interface Options {
  site: string
  indexable: boolean
  fileExists: (publicPath: string) => boolean
  /** Whether a path is a prerendered page, rather than a redirect or a 404. */
  isPage: (path: string) => boolean
}

const TITLE_SUFFIX = " | letshyre.ai"
const TITLE_MAX = 60
const DESC_MIN = 50
const DESC_MAX = 160

// Results are cut by pixel width, and CJK glyphs are about twice as wide.
const WIDE =
  /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/
export function width(s: string): number {
  let n = 0
  for (const ch of s) n += WIDE.test(ch) ? 2 : 1
  return n
}

/** Calls `visit` on every object in a JSON-LD tree, nested ones included. */
function eachNode(
  node: unknown,
  visit: (record: Record<string, unknown>) => void
): void {
  if (Array.isArray(node)) {
    for (const item of node) eachNode(item, visit)
    return
  }
  if (!node || typeof node !== "object") return
  const record = node as Record<string, unknown>
  visit(record)
  for (const value of Object.values(record)) eachNode(value, visit)
}

function jsonLdProblems(blocks: string[]): string[] {
  const defined = new Set<string>()
  const referenced = new Set<string>()
  const walk = (node: unknown) => {
    eachNode(node, (record) => {
      if (typeof record["@id"] === "string")
        (record["@type"] ? defined : referenced).add(record["@id"])
    })
  }
  try {
    for (const block of blocks) walk(JSON.parse(block))
  } catch {
    return ["JSON-LD doesn't parse"]
  }
  const dangling = [...referenced].filter((id) => !defined.has(id))
  return dangling.length
    ? [`JSON-LD @id not defined: ${dangling.join(", ")}`]
    : []
}

/** Problems with one prerendered page, empty when it's fine. */
export function checkPage(
  { lang, path, locales, html }: SeoPage,
  { site, indexable, fileExists, isPage }: Options
): string[] {
  const problems: string[] = []
  const fail = (ok: boolean, message: string) => {
    if (!ok) problems.push(message)
  }
  const self = site + localePath(lang, path)

  const title = titleOf(html)
  // the home title leads with the brand instead
  if (path === "")
    fail(
      title.startsWith("LetsHyre: "),
      `home title should start with "LetsHyre: "`
    )
  else
    fail(
      title.endsWith(TITLE_SUFFIX),
      `title should end with "${TITLE_SUFFIX}"`
    )
  fail(width(title) <= TITLE_MAX, `title wider than ${TITLE_MAX}: "${title}"`)

  const description = metaOf(html, "description")
  const w = width(description)
  fail(
    w >= DESC_MIN && w <= DESC_MAX,
    `description width ${w}, expected ${DESC_MIN}-${DESC_MAX}`
  )

  fail(canonicalOf(html) === self, `canonical isn't ${self}`)
  // a share card for another URL splits the page's likes and links in two
  fail(metaOf(html, "og:url") === self, `og:url isn't ${self}`)
  fail(htmlLangOf(html) === lang, `<html lang> isn't ${lang}`)

  const expected = new Map(
    locales.map((l) => [l, site + localePath(l, path)] as const)
  )
  if (locales.includes(DEFAULT_LOCALE))
    expected.set("x-default" as Locale, site + localePath(DEFAULT_LOCALE, path))
  const actual = alternatesOf(html)
  fail(
    actual.size === expected.size &&
      [...expected].every(([l, href]) => actual.get(l) === href),
    `hreflang ${[...actual.keys()].join(",")} doesn't match ready locales ${[...expected.keys()].join(",")}`
  )

  const image = metaOf(html, "og:image")
  fail(
    image.startsWith(site) && fileExists(image.slice(site.length)),
    `og:image missing on disk: ${image}`
  )
  for (const key of ["og:title", "og:locale", "twitter:card"]) {
    fail(metaOf(html, key) !== "", `${key} missing`)
  }

  // files such as /og/home.jpg are served as they are
  const redirected = internalLinksOf(html).filter(
    (href) => !/\.[a-z0-9]+$/i.test(href) && !isPage(href)
  )
  fail(
    redirected.length === 0,
    `links to pages that aren't published here: ${redirected.join(", ")}`
  )

  // sample people and jobs in illustrations mustn't be quoted as fact in snippets or AI answers
  const quotable = [
    ...html.matchAll(/<(?:div|section|span)\b[^>]*\brole="img"[^>]*>/g),
  ].filter(([tag]) => !tag.includes("data-nosnippet"))
  fail(
    quotable.length === 0,
    `${quotable.length} illustration(s) with role="img" lack data-nosnippet`
  )

  problems.push(...jsonLdProblems(jsonLdOf(html)))
  fail(h1Count(html) === 1, `expected one <h1>, found ${h1Count(html)}`)

  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html)
  fail(
    noindex !== indexable,
    indexable
      ? "indexable page is noindex"
      : "noindex build has an indexable page"
  )

  return problems
}

/** Nodes that share an `@id` must match on every page of a locale; engines merge them by `@id`. */
export function entityConflicts(
  pages: readonly { route: string; lang: string; html: string }[]
): string[] {
  const seen = new Map<string, { route: string; json: string }>()
  const problems: string[] = []
  for (const { route, lang, html } of pages) {
    for (const block of jsonLdOf(html)) {
      try {
        eachNode(JSON.parse(block), (record) => {
          const id = record["@id"]
          if (typeof id !== "string" || !record["@type"]) return
          const { "@context": _, ...rest } = record
          const json = JSON.stringify(rest)
          const first = seen.get(`${lang} ${id}`)
          if (!first) seen.set(`${lang} ${id}`, { route, json })
          else if (first.json !== json)
            problems.push(`${route}: JSON-LD ${id} differs from ${first.route}`)
        })
      } catch {
        // checkPage already reports JSON-LD that doesn't parse
      }
    }
  }
  return problems
}
