// usage: pnpm cloudfront:hosts

import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { pageNamespaces } from "../../apps/marketing/app/lib/pages.ts"
import { LOCALES } from "../../packages/i18n/src/config.ts"
import { computeReadiness } from "../../packages/i18n/src/node/readiness.ts"

export interface MarketingHosts {
  /** The host every other marketing host redirects to. */
  canonical: string
  /** Hosts served as they are, without a redirect: only while moving to a new canonical host. */
  alsoServe: string[]
  /** The one host search engines may index, or null while marketing is on beta. */
  indexed: string | null
}

const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/

/** Problems with the settings, or none. */
export function checkHosts(hosts: MarketingHosts): string[] {
  const problems: string[] = []
  for (const host of [hosts.canonical, ...hosts.alsoServe]) {
    if (!HOST.test(host)) problems.push(`"${host}" isn't a bare host name`)
  }
  if (hosts.alsoServe.includes(hosts.canonical))
    problems.push("canonical is also listed in alsoServe")
  // an indexed host that redirects elsewhere, or that isn't the canonical one, splits the site
  if (hosts.indexed !== null && hosts.indexed !== hosts.canonical)
    problems.push(
      `indexed must be null or the canonical host, not "${hosts.indexed}"`
    )
  return problems
}

const replaceLine = (source: string, name: string, value: string) => {
  const line = new RegExp(`^var ${name} = .*$`, "m")
  if (!line.test(source)) throw new Error(`no "var ${name}" line to replace`)
  return source.replace(line, `var ${name} = ${value}`)
}

export function routerWith(source: string, hosts: MarketingHosts) {
  const homes =
    computeReadiness({
      localesDir: fileURLToPath(
        new URL("../../apps/marketing/app/locales", import.meta.url)
      ),
      pages: { home: pageNamespaces("home") },
    }).get("home") ?? []
  let router = replaceLine(source, "CANONICAL", JSON.stringify(hosts.canonical))
  router = replaceLine(
    router,
    "ALSO_SERVE",
    JSON.stringify(hosts.alsoServe).replaceAll(",", ", ")
  )
  router = replaceLine(router, "LOCALES", JSON.stringify(LOCALES.join("|")))
  return replaceLine(router, "HOME_LOCALES", JSON.stringify(homes.join("|")))
}

export const headersWith = (source: string, hosts: MarketingHosts) =>
  replaceLine(source, "INDEXED", JSON.stringify(hosts.indexed ?? ""))

const here = (file: string) => new URL(file, import.meta.url)

export const readHosts = (): MarketingHosts =>
  JSON.parse(
    readFileSync(here("./marketing-hosts.json"), "utf8")
  ) as MarketingHosts

if (import.meta.main) {
  const hosts = readHosts()
  const problems = checkHosts(hosts)
  if (problems.length) {
    console.error(problems.map((p) => `✖ ${p}`).join("\n"))
    process.exit(1)
  }
  for (const [file, apply] of [
    ["./marketing-router.js", routerWith],
    ["./headers.js", headersWith],
  ] as const) {
    const source = readFileSync(here(file), "utf8")
    writeFileSync(here(file), apply(source, hosts))
  }
  console.log(
    `cloudfront:hosts: canonical ${hosts.canonical}, also ${hosts.alsoServe.join(", ") || "nothing"}, indexed ${hosts.indexed ?? "nothing"}`
  )
}
