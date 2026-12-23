// The edge functions, run in Node the way CloudFront runs them: one script, one global `handler`.
// usage: pnpm test:edge

import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"

import {
  checkHosts,
  headersWith,
  type MarketingHosts,
  readHosts,
  routerWith,
} from "./hosts.ts"

interface Header {
  value: string
}
interface Request {
  cookies?: Record<string, Header>
  uri: string
  querystring: Record<string, { value: string; multiValue?: Header[] }>
  headers: Record<string, Header>
}
interface Response {
  statusCode: number
  headers: Record<string, Header>
}
type Handler = (event: {
  request: Request
  response?: Response
}) => Request | Response

const sourceOf = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8")

const load = (
  file: string,
  edit: (source: string) => string = (source) => source
): Handler => {
  const source = edit(sourceOf(file))
  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs the file the way CloudFront does
  const run = new Function(`${source}\nreturn handler`) as () => Handler
  return run()
}

const BETA: MarketingHosts = {
  canonical: "beta.letshyre.ai",
  alsoServe: [],
  indexed: null,
}
// www is live on the distribution, beta still answers while links move over
const MOVING: MarketingHosts = {
  canonical: "www.letshyre.ai",
  alsoServe: ["beta.letshyre.ai"],
  indexed: null,
}
const LIVE: MarketingHosts = {
  canonical: "www.letshyre.ai",
  alsoServe: [],
  indexed: "www.letshyre.ai",
}

const request = (
  uri: string,
  host = "beta.letshyre.ai",
  querystring: Request["querystring"] = {}
): Request => ({ uri, querystring, headers: { host: { value: host } } })

const location = (result: Request | Response) =>
  "statusCode" in result
    ? `${result.statusCode} ${result.headers.location?.value}`
    : `rewrite ${result.uri}`

describe("marketing hosts", () => {
  it("are written into the committed functions", () => {
    const hosts = readHosts()
    assert.deepEqual(checkHosts(hosts), [])
    const router = sourceOf("./marketing-router.js")
    const headers = sourceOf("./headers.js")
    assert.equal(router, routerWith(router, hosts), "run pnpm cloudfront:hosts")
    assert.equal(
      headers,
      headersWith(headers, hosts),
      "run pnpm cloudfront:hosts"
    )
  })

  it("refuse an indexed host that isn't the canonical one", () => {
    assert.deepEqual(checkHosts(LIVE), [])
    assert.deepEqual(checkHosts(MOVING), [])
    assert.equal(checkHosts({ ...LIVE, indexed: "beta.letshyre.ai" }).length, 1)
    assert.equal(
      checkHosts({ ...MOVING, alsoServe: ["www.letshyre.ai"] }).length,
      1
    )
    assert.equal(
      checkHosts({ ...BETA, canonical: "https://beta.letshyre.ai/" }).length,
      1
    )
  })
})

describe("marketing-router", () => {
  const route = load("./marketing-router.js", (s) => routerWith(s, BETA))
  const answer = (uri: string, host?: string) =>
    location(route({ request: request(uri, host) }))

  it("sends every other host to the canonical one, path and query kept", () => {
    const result = route({
      request: request("/en/pricing", "d123.cloudfront.net", {
        a: { value: "1" },
      }),
    })
    assert.equal(
      location(result),
      "301 https://beta.letshyre.ai/en/pricing?a=1"
    )
    assert.equal(
      answer("/en", "www.letshyre.ai"),
      "301 https://beta.letshyre.ai/en"
    )
  })

  it("serves beta and www side by side while moving, and sends the rest to www", () => {
    const moving = load("./marketing-router.js", (s) => routerWith(s, MOVING))
    const at = (uri: string, host: string) =>
      location(moving({ request: request(uri, host) }))
    assert.equal(at("/en", "beta.letshyre.ai"), "rewrite /en/index.html")
    assert.equal(at("/en", "www.letshyre.ai"), "rewrite /en/index.html")
    assert.equal(at("/en", "letshyre.ai"), "301 https://www.letshyre.ai/en")
  })

  it("uses only published home locales on root requests", () => {
    const visit = (uri: string, value: string) =>
      route({
        request: { ...request(uri), cookies: { lh_locale: { value } } },
      })
    assert.equal(
      location(visit("/index.html", "hi")),
      "302 https://beta.letshyre.ai/hi"
    )
    assert.equal(location(visit("/", "xx")), "302 https://beta.letshyre.ai/en")
    assert.equal(
      location(visit("/fr/pricing", "hi")),
      "rewrite /fr/pricing/index.html"
    )
  })

  it("normalises index.html and trailing slashes", () => {
    assert.equal(answer("/en/index.html"), "301 https://beta.letshyre.ai/en")
    assert.equal(
      answer("/en/pricing/index.html"),
      "301 https://beta.letshyre.ai/en/pricing"
    )
    assert.equal(answer("/en/"), "301 https://beta.letshyre.ai/en")
    assert.equal(
      answer("/en/pricing/"),
      "301 https://beta.letshyre.ai/en/pricing"
    )
  })

  it("never redirects to another site", () => {
    for (const uri of [
      "//evil.com/",
      "///evil.com/",
      "/\\evil.com/",
      "//evil.com/index.html",
    ]) {
      const result = route({ request: request(uri) }) as Response
      const target = new URL(result.headers.location?.value ?? "", "https://x")
      assert.equal(target.host, "beta.letshyre.ai", uri)
    }
  })

  it("keeps the query string on a redirect, repeated keys included", () => {
    const result = route({
      request: request("/", "beta.letshyre.ai", {
        utm_source: { value: "x" },
        tag: { value: "a", multiValue: [{ value: "a" }, { value: "b" }] },
        saved: { value: "" },
      }),
    })
    assert.equal(
      location(result),
      "302 https://beta.letshyre.ai/en?utm_source=x&tag=a&tag=b&saved"
    )
  })

  it("keeps preference redirects private and canonical redirects cacheable", () => {
    const result = route({ request: request("/") }) as Response
    assert.equal(result.headers["cache-control"]?.value, "private, no-store")
    const canonical = route({ request: request("/en/") }) as Response
    assert.equal(canonical.headers["cache-control"]?.value, "max-age=86400")
    assert.match(
      result.headers["strict-transport-security"]?.value ?? "",
      /max-age=/
    )
  })

  it("serves locale pages from their index.html, up to four segments deep", () => {
    assert.equal(answer("/en"), "rewrite /en/index.html")
    assert.equal(answer("/ar"), "rewrite /ar/index.html")
    assert.equal(answer("/en/pricing"), "rewrite /en/pricing/index.html")
    assert.equal(
      answer("/en/blogs/glossary/ctc"),
      "rewrite /en/blogs/glossary/ctc/index.html"
    )
  })

  it("passes files through untouched", () => {
    for (const uri of [
      "/en.data",
      "/en/pricing.data",
      "/en/blogs/feed.xml",
      "/en/blogs/search.json",
      "/sitemap.xml",
      "/robots.txt",
      "/site.webmanifest",
      "/og/home.jpg",
      "/images/home/her-desk-960.avif",
    ]) {
      assert.equal(answer(uri), `rewrite ${uri}`, uri)
    }
  })

  it("leaves everything else to S3, which answers 404", () => {
    for (const uri of [
      "/xx/pricing",
      "/EN/pricing",
      "/en/Pricing",
      "/en/a/b/c/d",
      "/404",
      "/images/home/SOURCES.md",
    ]) {
      assert.equal(answer(uri), `rewrite ${uri}`, uri)
    }
  })

  it("never serves the deploy manifest", () => {
    assert.equal(answer("/_deploy/manifest.json"), "rewrite /_deploy")
  })
})

describe("spa-router", () => {
  const route = load("./spa-router.js", (s) =>
    s.replace(/^var HOST = ".*"$/m, 'var HOST = "adm.letshyre.ai"')
  )
  const answer = (uri: string, host = "adm.letshyre.ai") =>
    location(route({ request: request(uri, host) }))

  it("gives every route the shell, dots in parameters included", () => {
    assert.equal(answer("/"), "rewrite /index.html")
    assert.equal(answer("/employer/jobs/42"), "rewrite /index.html")
    assert.equal(answer("/shared-scorecard/abc.def"), "rewrite /index.html")
    assert.equal(answer("/_deploy/manifest.json"), "rewrite /index.html")
  })

  it("never answers a missing asset with the shell", () => {
    assert.equal(
      answer("/assets/gone-abc123.js"),
      "rewrite /assets/gone-abc123.js"
    )
    assert.equal(answer("/robots.txt"), "rewrite /robots.txt")
  })

  it("sends other hosts to its own", () => {
    assert.equal(
      answer("/kyc", "d456.cloudfront.net"),
      "301 https://adm.letshyre.ai/kyc"
    )
  })
})

describe("headers", () => {
  const respondWith = (hosts: MarketingHosts) =>
    load("./headers.js", (s) => headersWith(s, hosts))
  const respond = respondWith(LIVE)
  const run = (
    host: string,
    headers: Record<string, Header> = {},
    uri = "/en",
    handler = respond
  ) =>
    (
      handler({
        request: request(uri, host),
        response: { statusCode: 200, headers },
      }) as Response
    ).headers

  it("turns the S3 metadata policy into a report-only header", () => {
    const headers = run("beta.letshyre.ai", {
      "x-amz-meta-csp": { value: "default-src 'self'" },
      "x-amz-meta-csp-mode": { value: "report-only" },
      "x-amz-version-id": { value: "v1" },
    })
    assert.equal(
      headers["content-security-policy-report-only"]?.value,
      "default-src 'self'; frame-ancestors 'none'"
    )
    assert.equal(headers["content-security-policy"], undefined)
    assert.deepEqual(
      Object.keys(headers).filter((name) => name.startsWith("x-amz-")),
      []
    )
  })

  it("enforces the policy when the deploy says so", () => {
    const headers = run("app.letshyre.ai", {
      "x-amz-meta-csp": { value: "default-src 'self'" },
      "x-amz-meta-csp-mode": { value: "enforce" },
    })
    assert.ok(headers["content-security-policy"])
    assert.equal(headers["content-security-policy-report-only"], undefined)
  })

  it("keeps every marketing host but the indexed one out of search", () => {
    const noindex = (host: string, handler = respond) =>
      run(host, {}, "/en", handler)["x-robots-tag"]?.value
    assert.equal(noindex("www.letshyre.ai"), undefined)
    assert.equal(noindex("beta.letshyre.ai"), "noindex, nofollow")
    assert.equal(noindex("d123.cloudfront.net"), "noindex, nofollow")
    assert.equal(noindex("app.letshyre.ai"), "noindex, nofollow")
    assert.equal(noindex("adm.letshyre.ai"), "noindex, nofollow")
    // on beta nothing is indexed, and while moving www isn't yet
    assert.equal(
      noindex("beta.letshyre.ai", respondWith(BETA)),
      "noindex, nofollow"
    )
    assert.equal(
      noindex("www.letshyre.ai", respondWith(MOVING)),
      "noindex, nofollow"
    )
  })

  it("keeps data files, the search index and the feed out of search", () => {
    for (const uri of [
      "/en.data",
      "/en/pricing.data",
      "/en/blogs/search.json",
      "/en/blogs/feed.xml",
    ])
      assert.equal(
        run("www.letshyre.ai", {}, uri)["x-robots-tag"]?.value,
        "noindex, nofollow",
        uri
      )
    assert.equal(
      run("www.letshyre.ai", {}, "/sitemap.xml")["x-robots-tag"],
      undefined
    )
  })

  it("lets only the app use the camera and microphone", () => {
    assert.match(
      run("app.letshyre.ai")["permissions-policy"]?.value ?? "",
      /camera=\(self\)/
    )
    assert.match(
      run("www.letshyre.ai")["permissions-policy"]?.value ?? "",
      /camera=\(\)/
    )
  })
})
