import { expect, it } from "vitest"

import { heldBack, withoutHeldBack } from "./held-back"

const file = (path: string, publishedAt: string, draft = false) =>
  [
    `/content/blog/${path}.mdx`,
    `---
title: A post
description: What it says.
publishedAt: ${publishedAt}
audience: everyone
topic: hiring
draft: ${draft}
---

Text.
`,
  ] as const

it("holds back drafts and posts not due yet, and lets a post out on its date", () => {
  const files = [
    file("live/en", "2026-12-01"),
    file("due/en", "2026-12-16"),
    file("later/en", "2026-12-17"),
    file("draft/en", "2026-12-01", true),
  ]
  expect(heldBack(files, "2026-12-16")).toEqual([
    "/content/blog/later/",
    "/content/blog/draft/",
  ])
})

it("holds back only the translation when the post is live in another language", () => {
  const files = [
    file("offer/en", "2026-12-01"),
    file("offer/de", "2027-01-10"),
    file("raise/en", "2027-01-10"),
    file("raise/de", "2027-01-12"),
  ]
  expect(heldBack(files, "2026-12-16")).toEqual([
    "/content/blog/offer/de.mdx",
    "/content/blog/raise/",
  ])
})

it("excludes them from the globs over posts and no others", () => {
  const code = `import.meta.glob(["/content/blog/*/*.mdx", "/content/guides/*/*.mdx"])`
  expect(
    withoutHeldBack(code, [
      "/content/blog/raise/",
      "/content/blog/offer/de.mdx",
    ])
  ).toBe(
    `import.meta.glob(["/content/blog/*/*.mdx", "!/content/blog/raise/**", "!/content/blog/offer/de.mdx", "/content/guides/*/*.mdx"])`
  )
})
