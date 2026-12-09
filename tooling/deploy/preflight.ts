// Checks a deploy job's settings before anything is uploaded, so a typo fails in seconds.
// usage: node tooling/deploy/preflight.ts --app marketing
//   env: AWS_REGION, BUCKET, DISTRIBUTION_ID, CLOUDFRONT_DOMAIN (optional), SITE_HOST, CSP_MODE;
//        for marketing also VITE_ENV, VITE_SITE_URL, VITE_INDEXABLE

import { lookup } from "node:dns/promises"
import { parseArgs } from "node:util"

import { indexable } from "../../apps/marketing/app/lib/indexable.ts"
import { type MarketingHosts, readHosts } from "../../infra/cloudfront/hosts.ts"
import { type AppName, isAppName } from "./files.ts"

type Settings = Readonly<Record<string, string | undefined>>

const RULES: readonly [name: string, pattern: RegExp, example: string][] = [
  ["AWS_REGION", /^[a-z]{2}(-[a-z]+)+-\d$/, "ap-south-1"],
  ["BUCKET", /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/, "letshyre-prod-web-app"],
  ["DISTRIBUTION_ID", /^E[A-Z0-9]{8,}$/, "E1S25PYIAKH2UZ"],
  ["SITE_HOST", /^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "app.letshyre.ai"],
]

/** Every problem with the settings, or none. */
export function checkSettings(env: Settings): string[] {
  const problems: string[] = []
  for (const [name, pattern, example] of RULES) {
    const value = env[name]
    if (!value) problems.push(`${name} is not set`)
    else if (!pattern.test(value))
      problems.push(`${name} "${value}" doesn't look like ${example}`)
  }
  const domain = env.CLOUDFRONT_DOMAIN
  if (domain && !/^d[a-z0-9]+\.cloudfront\.net$/.test(domain))
    problems.push(
      `CLOUDFRONT_DOMAIN "${domain}" doesn't look like d1234abcd.cloudfront.net`
    )
  const csp = env.CSP_MODE
  if (csp && csp !== "report-only" && csp !== "enforce")
    problems.push(`CSP_MODE "${csp}" must be report-only or enforce`)
  return problems
}

/**
 * Marketing's build, its host and marketing-hosts.json must agree, or the site answers on a host
 * that redirects away, or tells search engines one thing in its pages and another at the edge.
 */
export function checkMarketing(env: Settings, hosts: MarketingHosts): string[] {
  const problems: string[] = []
  const host = env.SITE_HOST ?? ""
  const siteHost = URL.canParse(env.VITE_SITE_URL ?? "")
    ? new URL(env.VITE_SITE_URL ?? "").host
    : undefined
  if (siteHost === undefined)
    return [`VITE_SITE_URL "${env.VITE_SITE_URL ?? ""}" isn't a URL`]
  if (siteHost !== host)
    problems.push(
      `VITE_SITE_URL is on ${siteHost}, but the site deploys to SITE_HOST ${host}`
    )
  if (host !== hosts.canonical && !hosts.alsoServe.includes(host))
    problems.push(
      `marketing-hosts.json redirects ${host} to ${hosts.canonical}; serve it there first`
    )
  const build = indexable(env.VITE_ENV ?? "", env.VITE_INDEXABLE)
  const edge = hosts.indexed === host
  if (build !== edge)
    problems.push(
      build
        ? `the build is indexable, but marketing-hosts.json doesn't index ${host}`
        : `marketing-hosts.json indexes ${host}, but the build is noindex (VITE_INDEXABLE)`
    )
  return problems
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { app: { type: "string" } } })
  const app: AppName | undefined = isAppName(values.app)
    ? values.app
    : undefined
  if (!app) throw new Error("--app must be marketing, app or admin")
  const problems = [
    ...checkSettings(process.env),
    ...(app === "marketing" ? checkMarketing(process.env, readHosts()) : []),
  ]
  if (problems.length) {
    console.error(problems.map((p) => `✖ ${p}`).join("\n"))
    process.exit(1)
  }
  // a site can be uploaded before its DNS record exists; only the smoke test needs it
  const host = process.env.SITE_HOST ?? ""
  await lookup(host).then(
    () => {
      console.log(`preflight: settings look right, ${host} resolves`)
    },
    () => {
      console.log(
        `::warning::${host} doesn't resolve yet, so the smoke test will fail until its DNS record exists`
      )
    }
  )
}
