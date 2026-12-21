import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { computeReadiness } from "@workspace/i18n/node"

const LOCALES_DIR = join(import.meta.dirname, "../app/locales")

export function appLocales(dev = false) {
  const preview = (process.env.I18N_PREVIEW ?? (dev ? "1" : "0")) === "1"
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
    reviewed,
    shipped: preview
      ? complete
      : complete.filter((locale) => reviewed.includes(locale)),
    incomplete: reviewed.filter((locale) => !complete.includes(locale)),
  }
}
