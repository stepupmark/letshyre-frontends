// Lists translations whose English changed after the translation last did, from git history.
// usage: node tooling/i18n/stale.ts [--app]

import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import { LOCALES } from "../../packages/i18n/src/config.ts"
import type { Catalog } from "../../packages/i18n/src/create-i18n.ts"
import { flatten } from "../../packages/i18n/src/node/checks.ts"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const PLURAL = /_(zero|one|two|few|many|other)$/

const git = (...args: string[]) =>
  execFileSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "ignore"],
  })

// one git call for every file at every commit; spawning git per blob takes minutes
function blobs(specs: string[]): Map<string, string> {
  const out = execFileSync("git", ["cat-file", "--batch"], {
    cwd: ROOT,
    input: specs.join("\n") + "\n",
    maxBuffer: 1 << 30,
  })
  const found = new Map<string, string>()
  let at = 0
  for (const spec of specs) {
    const end = out.indexOf(10, at)
    const header = out.toString("utf8", at, end).split(" ")
    at = end + 1
    if (header[1] !== "blob") continue
    const size = Number(header[2])
    found.set(spec, out.toString("utf8", at, at + size))
    at += size + 1
  }
  return found
}

// case, ellipses and dashes don't change what a translation says
const meaning = (text: string) =>
  text.toLowerCase().replaceAll("...", "…").replace(/[-–—]/g, "-")

function values(json: string | undefined): Map<string, string> {
  if (json === undefined) return new Map()
  // plural forms count as one key, so a change to any form counts
  const merged = new Map<string, string>()
  for (const [key, value] of flatten(JSON.parse(json) as Catalog)) {
    const base = key.replace(PLURAL, "")
    merged.set(base, (merged.get(base) ?? "") + value)
  }
  return merged
}

const workingCopy = (file: string) =>
  existsSync(file) ? readFileSync(file, "utf8") : undefined

const targets = LOCALES.filter((locale) => locale !== "en")
export function staleKeys(app: "app" | "marketing") {
  const dir = `apps/${app}/app/locales`
  const stale = new Map<string, string[]>()

  for (const file of readdirSync(join(ROOT, dir, "en"))) {
    const paths = ["en", ...targets].map((locale) => `${dir}/${locale}/${file}`)
    const commits = git("log", "--reverse", "--format=%H", "--", ...paths)
      .split("\n")
      .filter(Boolean)
    const contents = blobs(
      commits.flatMap((c) => paths.map((p) => `${c}:${p}`))
    )
    // for each locale and key, the English the translation was last written against
    const basis = new Map<string, string>()
    let previous = new Map<string, Map<string, string>>()
    for (const commit of [...commits, null]) {
      const current = new Map(
        ["en", ...targets].map((locale) => [
          locale,
          values(
            commit
              ? contents.get(`${commit}:${dir}/${locale}/${file}`)
              : workingCopy(join(ROOT, dir, locale, file))
          ),
        ])
      )
      const english = current.get("en") ?? new Map<string, string>()
      for (const locale of targets) {
        const before = previous.get(locale)
        for (const [key, value] of current.get(locale) ?? []) {
          if (before?.get(key) !== value)
            basis.set(`${locale} ${key}`, english.get(key) ?? "")
        }
      }
      previous = current
    }
    const english = previous.get("en") ?? new Map<string, string>()
    for (const locale of targets) {
      for (const key of previous.get(locale)?.keys() ?? []) {
        const was = basis.get(`${locale} ${key}`)
        if (
          was === undefined ||
          meaning(was) === meaning(english.get(key) ?? "")
        )
          continue
        const id = `${file.slice(0, -5)}:${key}`
        stale.set(id, [...(stale.get(id) ?? []), locale])
      }
    }
  }

  return stale
}

if (import.meta.main) {
  const stale = staleKeys(process.argv.includes("--app") ? "app" : "marketing")
  for (const [id, locales] of stale) console.log(`${id}  ${locales.join(" ")}`)
  console.log(
    stale.size ? `\n${stale.size} stale key(s)` : "i18n: no stale translations"
  )
}
