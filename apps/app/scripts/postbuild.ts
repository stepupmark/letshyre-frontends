// Runs after `react-router build`: CSP for the SPA shell, the JS budget and the shipped locales.

import { readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import { loadEnv } from "vite"

import {
  initialScriptsOf,
  nginxMap,
  pagePolicy,
  POLICY_MAX,
} from "../../../tooling/csp.ts"
import { parseEnv } from "../app/lib/env.schema.ts"
import { appLocales } from "./locales.ts"

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)))
const CLIENT = join(ROOT, "build/client")
const INDEX = join(CLIENT, "index.html")
// a ratchet, raise it only on purpose
const JS_BUDGET = 180 * 1024

const env = parseEnv(loadEnv("production", ROOT, "VITE_"))
const api = new URL(env.VITE_API_BASE_URL).origin
// uploaded photos, resumes and recordings are served by the API
const media = [api]
// recorded voice answers play from presigned S3 URLs; the global endpoint can
// redirect to the regional one, and CSP checks the redirect target too
const voiceAnswers = [
  "https://letshyre-aws-prod.s3.amazonaws.com",
  "https://letshyre-aws-prod.s3.ap-south-1.amazonaws.com",
]
// the invitation preview frame shows the logo the API puts in every email
const emailAssets = ["https://letshyre.com"]

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`
const problems: string[] = []

const html = readFileSync(INDEX, "utf8")

const policy = pagePolicy(html, {
  script: ["https://checkout.razorpay.com"],
  frame: ["https://api.razorpay.com"],
  connect: [api, "https://api.razorpay.com", "https://lumberjack.razorpay.com"],
  img: ["blob:", ...media, ...emailAssets],
  media: ["blob:", ...media, ...voiceAnswers],
})
writeFileSync(join(ROOT, "build/csp.map"), nginxMap(new Map(), policy))
if (policy.length > POLICY_MAX) {
  problems.push(
    `CSP is ${policy.length} bytes, over the ${POLICY_MAX} the host can carry`
  )
}

if (!html.includes('name="robots" content="noindex, nofollow"')) {
  problems.push("index.html: missing noindex")
}
// shared links (register, scorecards) unfurl from this HTML alone
if (!/<title>[^<]+<\/title>/.test(html)) {
  problems.push("index.html: missing <title>")
}

const js = initialScriptsOf(html)
  .map((src) => gzipSync(readFileSync(join(CLIENT, src))).length)
  .reduce((a, b) => a + b, 0)
// a preview build carries every unreviewed locale's loaders and never reaches production
if (js > JS_BUDGET && process.env.I18N_PREVIEW !== "1") {
  problems.push(`initial JS is ${kb(js)} gzip, budget ${kb(JS_BUDGET)}`)
}

const locales = appLocales()
if (locales.incomplete.length) {
  problems.push(
    `reviewed but missing translations, so left out: ${locales.incomplete.join(", ")}`
  )
}

if (problems.length) {
  console.error(problems.map((p) => `✖ ${p}`).join("\n"))
  process.exit(1)
}
console.log(
  `postbuild: initial JS ${kb(js)} of ${kb(JS_BUDGET)}, CSP in csp.map, locales ${locales.shipped.join(" ")}`
)
