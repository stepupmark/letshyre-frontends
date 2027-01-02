import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { FURTHER_READING, listedLocales, REVIEWED_LOCALES } from "./pages"

describe("what search engines are told", () => {
  it("names only reviewed locales in hreflang, and none from an unreviewed page", () => {
    const published = [...REVIEWED_LOCALES, "unreviewed"]
    expect(listedLocales("en", published)).toEqual(REVIEWED_LOCALES)
    expect(listedLocales("unreviewed", published)).toEqual([])
  })
})

it("points further reading only at posts that exist, so a typo can't hide one for good", () => {
  for (const slug of Object.values(FURTHER_READING).flat())
    expect(existsSync(`content/blog/${slug}/en.mdx`), slug).toBe(true)
})
