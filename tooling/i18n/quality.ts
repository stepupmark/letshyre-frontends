import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"

import { REVIEWED_LOCALES } from "../../apps/marketing/app/lib/pages.ts"
import { isLocale, LOCALES } from "../../packages/i18n/src/config.ts"
import type { Catalog } from "../../packages/i18n/src/create-i18n.ts"
import { BLOCKING, flatten } from "../../packages/i18n/src/node/checks.ts"
import {
  checkAll,
  readCatalogs,
} from "../../packages/i18n/src/node/readiness.ts"
import { type Review, revisions, unreviewed } from "./review.ts"
import { staleKeys } from "./stale.ts"

const verifyOnly = process.argv.includes("--verify")
const root = resolve(import.meta.dirname, "../..")
type Project = "app" | "marketing"
const reviews = JSON.parse(
  readFileSync(join(import.meta.dirname, "reviews.json"), "utf8")
) as Record<Project, Record<string, Review>>

const exceptions = new Set([
  "LetsHyre",
  "LinkedIn",
  "Windows",
  "macOS",
  "React",
  "TypeScript",
  "PDF",
  "GST",
  "GSTIN",
  "PAN",
  "KYC",
  "LPA",
  "YYYY",
  "Free",
  "Pro",
  "Business",
  "Enter",
  "Zoom",
  "India",
  "Vyshnavi Rao",
  "Arjun Mehta",
  "Meera Shah",
  "Alex Morgan",
])
function needsTranslation(key: string, text: string) {
  if (/\.(id|type)$/.test(key) || /^(Ctrl |https?:)|@/.test(text)) return false
  const words = text.replace(/{{[^}]+}}|<[^>]+>/g, "").match(/[a-z]+/gi) ?? []
  return (
    words.some((word) => word.length >= 3 && !exceptions.has(word)) &&
    !exceptions.has(text)
  )
}

function report(app: Project) {
  const dir = join(root, "apps", app, "app/locales")
  const catalogs = readCatalogs(dir)
  const english = catalogs.get("en")
  if (!english) throw new Error("Missing English catalogs for " + app)
  const reviewed =
    app === "app"
      ? (JSON.parse(
          readFileSync(join(dir, "reviewed.json"), "utf8")
        ) as string[])
      : REVIEWED_LOCALES
  if (!reviewed.includes("en") || reviewed.some((lang) => !isLocale(lang)))
    throw new Error(
      app + ": reviewed locales must include English and use supported codes"
    )
  const locales = LOCALES.map((locale) => {
    const target = catalogs.get(locale) ?? new Map<string, Catalog>()
    const current = revisions(english, target)
    const approved = reviewed.includes(locale)
    const outdated =
      locale !== "en" && approved
        ? unreviewed(reviews[app][locale], current)
        : []
    if (outdated.length > 0) {
      console.error(
        `${app}/${locale}: renew native review for ${outdated.join(", ")}`
      )
      process.exitCode = 1
    }
    const review =
      outdated.length > 0 ? "expired" : approved ? "approved" : "pending"
    return { locale, review, revisions: current, target }
  })

  if (verifyOnly) return
  const issues = checkAll(catalogs)
  const stale = staleKeys(app)
  const details = locales.map(({ locale, review, revisions, target }) => {
    const namespaces = Object.fromEntries(
      [...english].map(([ns, catalog]) => {
        const problems = issues.filter(
          (i) => i.locale === locale && i.ns === ns
        )
        const strings = flatten(target.get(ns) ?? {})
        const unchanged =
          locale === "en"
            ? []
            : [...flatten(catalog)]
                .filter(
                  ([key, value]) =>
                    strings.get(key) === value && needsTranslation(key, value)
                )
                .map(([key]) => key)
        const outdated = [...stale]
          .filter(
            ([id, langs]) => id.startsWith(ns + ":") && langs.includes(locale)
          )
          .map(([id]) => id.slice(ns.length + 1))
        return [
          ns,
          {
            ready: !problems.some((i) => BLOCKING.has(i.kind)),
            issues: problems.map((i) => i.kind + ":" + i.key),
            stale: outdated,
            possibleEnglish: unchanged,
          },
        ] as const
      })
    )
    return [
      locale,
      {
        review,
        revisions,
        namespaces,
      },
    ] as const
  })
  return {
    staleKeys: stale.size,
    locales: Object.fromEntries(details),
  }
}

const project = process.argv.slice(2).find((arg) => arg !== "--verify")
if (project !== undefined && project !== "app" && project !== "marketing")
  throw new Error("Expected app or marketing")
const projects: Project[] =
  project === undefined ? ["marketing", "app"] : [project]
const results = projects.map((app) => [app, report(app)] as const)
if (!verifyOnly)
  console.log(JSON.stringify(Object.fromEntries(results), null, 2))
