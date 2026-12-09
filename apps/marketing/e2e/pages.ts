import { readFileSync } from "node:fs"

// every prerendered page, from postbuild; the sitemap leaves out noindex ones, so specs walk this
const pages = JSON.parse(
  readFileSync(new URL("../build/pages.json", import.meta.url), "utf8")
) as { path: string; lang: string; alternates: Record<string, string> }[]

export interface BuiltPage {
  path: string
  lang: string
  /** locale → path of the same page, for every locale it's published in */
  alternates: Map<string, string>
}

export const PAGES: BuiltPage[] = pages.map((page) => ({
  ...page,
  alternates: new Map(Object.entries(page.alternates)),
}))

export const RTL = new Set(["ar", "ur"])

/** Other locales only add translated copy, so the chromium project covers them. */
export const otherEngine = (lang: string, project: string) =>
  lang !== "en" && project !== "chromium"
