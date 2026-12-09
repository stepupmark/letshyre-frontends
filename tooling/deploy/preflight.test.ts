// usage: pnpm test:deploy

import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { checkMarketing, checkSettings } from "./preflight.ts"

const good = {
  AWS_REGION: "ap-south-1",
  BUCKET: "letshyre-prod-web-marketing",
  DISTRIBUTION_ID: "E1S25PYIAKH2UZ",
  CLOUDFRONT_DOMAIN: "d37v698yiv2fu8.cloudfront.net",
  SITE_HOST: "beta.letshyre.ai",
  CSP_MODE: "report-only",
}

describe("checkSettings", () => {
  it("accepts a complete set, with the optional ones left empty", () => {
    assert.deepEqual(checkSettings(good), [])
    assert.deepEqual(
      checkSettings({ ...good, CLOUDFRONT_DOMAIN: "", CSP_MODE: "" }),
      []
    )
  })

  it("names every missing setting at once", () => {
    assert.deepEqual(
      checkSettings({ ...good, BUCKET: "", DISTRIBUTION_ID: "" }),
      ["BUCKET is not set", "DISTRIBUTION_ID is not set"]
    )
  })

  it("catches values pasted into the wrong field or with extra bits", () => {
    const problems = checkSettings({
      ...good,
      DISTRIBUTION_ID: "d37v698yiv2fu8.cloudfront.net",
      SITE_HOST: "https://beta.letshyre.ai/",
      CLOUDFRONT_DOMAIN: "E1S25PYIAKH2UZ",
      CSP_MODE: "on",
    })
    assert.equal(problems.length, 4)
  })
})

describe("checkMarketing", () => {
  const beta = {
    SITE_HOST: "beta.letshyre.ai",
    VITE_ENV: "production",
    VITE_SITE_URL: "https://beta.letshyre.ai",
    VITE_INDEXABLE: "false",
  }
  const live = {
    SITE_HOST: "www.letshyre.ai",
    VITE_ENV: "production",
    VITE_SITE_URL: "https://www.letshyre.ai",
    VITE_INDEXABLE: "true",
  }
  const BETA = { canonical: "beta.letshyre.ai", alsoServe: [], indexed: null }
  const MOVING = {
    canonical: "www.letshyre.ai",
    alsoServe: ["beta.letshyre.ai"],
    indexed: null,
  }
  const LIVE = {
    canonical: "www.letshyre.ai",
    alsoServe: [],
    indexed: "www.letshyre.ai",
  }

  it("accepts beta, a beta deploy while moving, and the live site", () => {
    assert.deepEqual(checkMarketing(beta, BETA), [])
    assert.deepEqual(checkMarketing(beta, MOVING), [])
    assert.deepEqual(checkMarketing(live, LIVE), [])
  })

  it("refuses a build made for another host", () => {
    assert.match(
      checkMarketing(
        { ...beta, VITE_SITE_URL: "https://www.letshyre.ai" },
        BETA
      ).join(),
      /VITE_SITE_URL is on www.letshyre.ai/
    )
  })

  it("refuses a host the edge redirects away from", () => {
    assert.match(
      checkMarketing(beta, LIVE).join(),
      /redirects beta.letshyre.ai/
    )
  })

  it("refuses a build and an edge that disagree about indexing", () => {
    assert.match(
      checkMarketing({ ...live, VITE_INDEXABLE: "false" }, LIVE).join(),
      /the build is noindex/
    )
    assert.match(
      checkMarketing(
        { ...beta, VITE_INDEXABLE: "", VITE_ENV: "production" },
        BETA
      ).join(),
      /the build is indexable/
    )
  })
})
