import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { computeReadiness } from "@workspace/i18n/node"

const LOCALES_DIR = join(import.meta.dirname, "../app/locales")

// a locale ships only when every app namespace is complete, so no screen mixes
// languages, and a native speaker has reviewed it; I18N_PREVIEW=1 skips the review
// so reviewers can see their locale on staging
export function appLocales() {
  const namespaces = readdirSync(join(LOCALES_DIR, "en")).map((f) =>
    f.slice(0, -5)
  )
  const complete: string[] =
    computeReadiness({
      localesDir: LOCALES_DIR,
      pages: { app: namespaces },
    }).get("app") ?? []
  const reviewed = JSON.parse(
    readFileSync(join(LOCALES_DIR, "reviewed.json"), "utf8")
  ) as string[]
  return {
    shipped:
      process.env.I18N_PREVIEW === "1"
        ? complete
        : complete.filter((locale) => reviewed.includes(locale)),
    incomplete: reviewed.filter((locale) => !complete.includes(locale)),
  }
}
