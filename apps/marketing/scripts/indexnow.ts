// Tells IndexNow search engines (Bing, Yandex, Seznam…) which pages changed. Run after a
// production deploy on letshyre.ai, with the INDEXNOW_KEY the build was made with.
// usage: INDEXNOW_KEY=… node scripts/indexnow.ts [since YYYY-MM-DD, default today]

import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)))
const key = process.env.INDEXNOW_KEY
const since = process.argv[2] ?? new Date().toISOString().slice(0, 10)
if (!key) throw new Error("INDEXNOW_KEY is not set")

const home = readFileSync(join(ROOT, "build/client/en/index.html"), "utf8")
if (/<meta name="robots" content="[^"]*noindex/.test(home))
  throw new Error(
    "indexnow: this build is noindex (VITE_INDEXABLE=false), so its URLs must not be announced"
  )

// sitemap.xml is an index of one sitemap per kind of page
const index = readFileSync(join(ROOT, "build/client/sitemap.xml"), "utf8")
const urls = [...index.matchAll(/<sitemap>\s*<loc>([^<]+)<\/loc>/g)]
  .map(([, loc = ""]) =>
    readFileSync(
      join(ROOT, "build/client", new URL(loc).pathname.slice(1)),
      "utf8"
    )
  )
  .flatMap((sitemap) => [
    ...sitemap.matchAll(
      /<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g
    ),
  ])
  .filter(([, , lastmod = ""]) => lastmod >= since)
  .map(([, loc = ""]) => loc)

if (!urls.length) {
  console.log(`indexnow: nothing changed since ${since}`)
  process.exit(0)
}

const host = new URL(urls[0] ?? "").host

// until DNS and the edge functions point at this build, engines would crawl another site
async function servesThisBuild(): Promise<boolean> {
  try {
    const keyFile = await fetch(`https://${host}/${key}.txt`)
    const home = await fetch(`https://${host}/en`, {
      method: "HEAD",
      redirect: "manual",
    })
    return (
      (await keyFile.text()).trim() === key &&
      home.status === 200 &&
      !(home.headers.get("x-robots-tag") ?? "").includes("noindex")
    )
  } catch {
    return false
  }
}
const live = await servesThisBuild()
if (!live) {
  console.log(
    `::warning::indexnow: https://${host} isn't serving this build as indexable yet; nothing sent. Re-run the deploy once it is.`
  )
  process.exit(0)
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: urls.slice(0, 10_000),
  }),
})
if (!response.ok) {
  throw new Error(`indexnow: ${response.status} ${await response.text()}`)
}
console.log(`indexnow: sent ${urls.length} url(s) changed since ${since}`)
