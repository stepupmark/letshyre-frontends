// Runs after `react-router build`: sitemap, robots, SEO and size checks, CSP.

import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import { type Locale, localePath } from "@workspace/i18n"
import { loadEnv } from "vite"

import { parseEnv } from "../app/lib/env.schema.ts"
import {
  isReviewed,
  listedLocales,
  PAGES,
  type PageId,
  UNLISTED_PAGES,
} from "../app/lib/pages.ts"
import { resumeBlogBuild } from "../app/lib/blog/build.ts"
import { previewsOn } from "../app/lib/blog/list.ts"
import type { BlogRoute } from "../app/lib/blog/routes.ts"
import { BLOG_DIR, GLOSSARY_DIR, readiness } from "../app/lib/readiness.ts"
import { initialScriptsOf, nginxMap, POLICY_MAX } from "../../../tooling/csp.ts"
import { pagePolicy } from "./csp.ts"
import {
  type BlogCopy,
  englishBlog,
  type LlmsPage,
  readIntro,
  readJson,
  renderLlms,
} from "./llms.ts"
import { strayPostPages } from "./blog-parity.ts"
import { heldBackLeaks } from "./held-back-leaks.ts"
import { writeSecurityTxt } from "./security-txt.ts"
import { checkPage, entityConflicts } from "./seo-checks.ts"
import {
  blogSitemapPages,
  newestOf,
  renderRobots,
  renderSitemap,
  renderSitemapIndex,
} from "./sitemap.ts"

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)))
const CLIENT = join(ROOT, "build/client")
const HTML_BUDGET = 60 * 1024
// a long post nears the cap one figure at a time; flag it while there's still room to trim
const HTML_WARNING = 0.85 * HTML_BUDGET
// react, react-router and i18next alone are ~130 kB; ratchets, not targets (home has ~5 kB spare)
const JS_BUDGET = 280 * 1024
const HOME_JS_BUDGET = 260 * 1024

const env = parseEnv(loadEnv("production", ROOT, "VITE_"))
const site = env.VITE_SITE_URL.replace(/\/$/, "")
const apiOrigin = new URL(env.VITE_API_BASE_URL).origin
const indexable = env.VITE_INDEXABLE
const indexNowKey = process.env.INDEXNOW_KEY

// the code each page is built from; a shared component changing doesn't make every page new
const SOURCES: Partial<Record<PageId, string[]>> = {
  home: ["app/features/home"],
  terms: ["app/features/legal"],
  privacy: ["app/features/legal"],
  refund: ["app/features/legal"],
  employerGuide: ["app/features/employer-guide"],
  candidateGuide: ["app/features/candidate-guide"],
  blog: ["app/features/blog", BLOG_DIR],
}

const gitDates = new Map<string, string>()
const lastCommit = (paths: string[]) => {
  const key = paths.join("\0")
  if (!gitDates.has(key)) {
    let date = ""
    try {
      date = execFileSync(
        "git",
        ["log", "-1", "--format=%cs", "--", ...paths],
        {
          cwd: ROOT,
          encoding: "utf8",
        }
      ).trim()
    } catch {
      // no git (tarball build): fall back to today
    }
    gitDates.set(key, date)
  }
  return gitDates.get(key) ?? ""
}

const today = new Date().toISOString().slice(0, 10)
const lastmod = (id: PageId) => (lang: Locale) =>
  lastCommit([
    ...(SOURCES[id] ?? [`app/features/${id}`]),
    ...PAGES[id].namespaces.map((ns) => `app/locales/${lang}/${ns}.json`),
  ]) || today

const htmlFile = (route: string) => join(CLIENT, route, "index.html")
const gzipSize = (file: string) => gzipSync(readFileSync(file)).length
const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`
// the date and previews the build used, so the pages checked are the pages it prerendered
const blog = resumeBlogBuild(join(ROOT, "build"), previewsOn(env.VITE_ENV))
const {
  pages: ready,
  posts,
  terms,
  routes: blogRoutes,
} = readiness(ROOT, blog.previews, blog.date)
const problems: string[] = []
const warnings: string[] = []
const policies = new Map<string, string>()

function blogLastmod(route: BlogRoute) {
  if (route.updated) return route.updated
  if (route.kind === "term")
    return (
      lastCommit([`${GLOSSARY_DIR}/${route.term}/${route.lang}.mdx`]) || today
    )
  if (route.kind === "glossary") return lastCommit([GLOSSARY_DIR]) || today
  return lastmod("blog")(route.lang)
}

const blogSitemap = (glossary: boolean) =>
  blogSitemapPages(blogRoutes, glossary, (route) =>
    route ? blogLastmod(route) : today
  ).map((page) => ({ ...page, locales: page.locales.filter(isReviewed) }))
const sitemaps = Object.entries({
  "sitemap-pages.xml": [...ready]
    .filter(([id]) => !UNLISTED_PAGES.includes(id))
    .map(([id, locales]) => ({
      path: PAGES[id].path,
      locales: locales.filter(isReviewed),
      lastmod: lastmod(id),
    })),
  "sitemap-blog.xml": blogSitemap(false),
  "sitemap-glossary.xml": blogSitemap(true),
}).filter(([, pages]) => pages.some((page) => page.locales.length))
for (const [file, pages] of sitemaps)
  writeFileSync(join(CLIENT, file), renderSitemap(site, pages))
writeFileSync(
  join(CLIENT, "sitemap.xml"),
  renderSitemapIndex(
    site,
    sitemaps.map(([file, pages]) => ({ file, lastmod: newestOf(pages) }))
  )
)
writeFileSync(join(CLIENT, "robots.txt"), renderRobots(site, indexable))
writeSecurityTxt(CLIENT, site)

// IndexNow checks this file before it accepts a ping (scripts/indexnow.ts)
if (indexNowKey && !/^[a-zA-Z0-9-]{8,128}$/.test(indexNowKey))
  problems.push("INDEXNOW_KEY: use 8 to 128 letters, digits or dashes")
else if (indexNowKey)
  writeFileSync(join(CLIENT, `${indexNowKey}.txt`), indexNowKey)

const englishMeta = (id: PageId) =>
  (
    readJson(ROOT, `app/locales/en/${PAGES[id].namespaces[0]}.json`) as {
      meta: { title: string; description: string }
    }
  ).meta
const llmsPages: LlmsPage[] = [...ready]
  .filter(
    ([id, locales]) => locales.includes("en") && !UNLISTED_PAGES.includes(id)
  )
  .map(([id]) => ({ id, path: PAGES[id].path, ...englishMeta(id) }))
writeFileSync(
  join(CLIENT, "llms.txt"),
  renderLlms(
    site,
    readIntro(ROOT),
    llmsPages,
    englishBlog(
      readJson(ROOT, "app/locales/en/blog.json") as BlogCopy,
      posts,
      terms
    )
  )
)

const routes = [
  ...[...ready].flatMap(([id, locales]) =>
    locales.map((lang) => ({
      lang,
      path: PAGES[id].path,
      locales,
      unlisted: UNLISTED_PAGES.includes(id),
    }))
  ),
  ...blogRoutes.map(({ lang, path, locales }) => ({
    lang,
    path,
    locales,
    unlisted: false,
  })),
]

const pagePaths = new Set(
  routes.map((page) => localePath(page.lang, page.path))
)

// every prerendered page with the locales it's published in; e2e walks this, not the sitemap
writeFileSync(
  join(ROOT, "build/pages.json"),
  JSON.stringify(
    routes.map((page) => ({
      path: localePath(page.lang, page.path),
      lang: page.lang,
      alternates: Object.fromEntries(
        page.locales.map((l) => [l, localePath(l, page.path)])
      ),
    }))
  )
)

const builtPages: { route: string; lang: string; html: string }[] = []
for (const page of routes) {
  const route = localePath(page.lang, page.path)
  const file = htmlFile(route)
  if (!existsSync(file)) {
    problems.push(`${route}: not prerendered`)
    continue
  }
  const html = readFileSync(file, "utf8")
  builtPages.push({ route, lang: page.lang, html })

  for (const problem of checkPage(
    { ...page, locales: listedLocales(page.lang, page.locales), html },
    {
      site,
      indexable: indexable && !page.unlisted && isReviewed(page.lang),
      fileExists: (path) => existsSync(join(CLIENT, path)),
      isPage: (path) => pagePaths.has(path),
    }
  )) {
    problems.push(`${route}: ${problem}`)
  }

  const policy = pagePolicy(html, apiOrigin)
  policies.set(route, policy)

  const htmlSize = gzipSize(file)
  if (htmlSize > HTML_BUDGET) {
    problems.push(
      `${route}: HTML is ${kb(htmlSize)} gzip, budget ${kb(HTML_BUDGET)}`
    )
  } else if (htmlSize > HTML_WARNING) {
    warnings.push(
      `${route}: HTML is ${kb(htmlSize)} gzip, ${Math.round((htmlSize / HTML_BUDGET) * 100)}% of the ${kb(HTML_BUDGET)} budget`
    )
  }
  const jsSize = initialScriptsOf(html)
    .map((src) => gzipSize(join(CLIENT, src)))
    .reduce((a, b) => a + b, 0)
  const jsBudget = page.path === "" ? HOME_JS_BUDGET : JS_BUDGET
  if (jsSize > jsBudget) {
    problems.push(
      `${route}: initial JS is ${kb(jsSize)} gzip, budget ${kb(jsBudget)}`
    )
  }
}

problems.push(...entityConflicts(builtPages))
problems.push(...strayPostPages(CLIENT, ready.get("blog") ?? [], pagePaths))
if (!blog.previews)
  problems.push(...heldBackLeaks(ROOT, join(CLIENT, "assets"), blog.date))

// any unknown URL is answered with the 404 page, so its policy is the default
let fallbackPolicy = "default-src 'self'"
const notFound = htmlFile("/404")
if (existsSync(notFound)) {
  const html = readFileSync(notFound, "utf8")
  fallbackPolicy = pagePolicy(html, apiOrigin)
  if (!html.includes("noindex")) problems.push("/404: should be noindex")
} else {
  problems.push("/404: not prerendered")
}

for (const [route, policy] of new Map([
  ...policies,
  ["/404", fallbackPolicy],
])) {
  if (policy.length > POLICY_MAX)
    problems.push(
      `${route}: CSP is ${policy.length} bytes, over the ${POLICY_MAX} the host can carry`
    )
}
writeFileSync(join(ROOT, "build/csp.map"), nginxMap(policies, fallbackPolicy))

if (warnings.length) console.warn(warnings.map((w) => `! ${w}`).join("\n"))
if (problems.length) {
  console.error(problems.map((p) => `✖ ${p}`).join("\n"))
  console.error(`\npostbuild: ${problems.length} problem(s)`)
  process.exit(1)
}
console.log(
  `postbuild: ${routes.length} pages checked, sitemap, robots and llms.txt written (${indexable ? "indexable" : "noindex"}), CSP in csp.map`
)
