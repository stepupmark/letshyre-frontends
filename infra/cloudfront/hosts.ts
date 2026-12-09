// Writes marketing-hosts.json into the marketing router and the headers function, so the code
// pasted into CloudFront always carries the hosts the repo says (docs/deployment.md §10).
// usage: pnpm cloudfront:hosts

import { readFileSync, writeFileSync } from "node:fs"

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

export const routerWith = (source: string, hosts: MarketingHosts) =>
  replaceLine(
    replaceLine(source, "CANONICAL", JSON.stringify(hosts.canonical)),
    "ALSO_SERVE",
    JSON.stringify(hosts.alsoServe).replaceAll(",", ", ")
  )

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
