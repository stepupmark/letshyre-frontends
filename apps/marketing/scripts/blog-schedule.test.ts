import { describe, expect, it } from "vitest"

import {
  blogLinksOf,
  type ScheduledPost,
  scheduleIssues,
} from "./blog-schedule"

const TODAY = "2026-12-12"

const post = (
  slug: string,
  publishedAt: string,
  links: string[] = [],
  draft = false
): ScheduledPost => ({
  slug,
  lang: "en",
  draft,
  publishedAt,
  file: `${slug}/en.mdx`,
  links: links.map((link) => `en/${link}`),
})

const series = (...posts: string[]) => [
  { id: "changing-jobs", lang: "en" as const, title: "Changing jobs", posts },
]

describe("blogLinksOf", () => {
  it("finds the posts a body links to, ignoring anchors and other pages", () => {
    const source = `---
title: x
---

See [the guide](/en/blogs/negotiate-offer#counter), [again](/en/blogs/negotiate-offer/),
[pricing](/en/pricing), [a topic](/en/blogs/topics/careers) and [ESOPs](/de/blogs/startup-esops).
`
    expect(blogLinksOf(source)).toEqual([
      "en/negotiate-offer",
      "de/startup-esops",
    ])
  })
})

describe("scheduleIssues", () => {
  it("passes a post that links to one published the same day or earlier", () => {
    const posts = [
      post("a", "2026-12-20", ["b", "c"]),
      post("b", "2026-12-20"),
      post("c", "2026-12-01"),
    ]
    expect(scheduleIssues(posts, [], TODAY)).toEqual([])
  })

  it("fails a post that goes live before a post it links to", () => {
    const issues = scheduleIssues(
      [post("a", "2026-12-15", ["b"]), post("b", "2026-12-20")],
      [],
      TODAY
    )
    expect(issues).toEqual([
      expect.objectContaining({ file: "a/en.mdx", level: "error" }),
    ])
    expect(issues[0]?.message).toContain("b, published 2026-12-20")
  })

  it("fails a scheduled post that links to a draft, but not a draft that links to one", () => {
    const issues = scheduleIssues(
      [
        post("a", "2026-12-15", ["b"]),
        post("b", "2026-12-01", [], true),
        post("c", "2026-12-01", ["b"], true),
      ],
      [],
      TODAY
    )
    expect(issues.map((issue) => issue.file)).toEqual(["a/en.mdx"])
  })

  it("leaves links to other pages, and to other locales' posts, to the path check", () => {
    const posts = [
      { ...post("a", "2026-12-01"), links: ["en/topics", "de/b"] },
      post("b", "2026-12-20"),
    ]
    expect(scheduleIssues(posts, [], TODAY)).toEqual([])
  })

  it("warns when a series part publishes before the part ahead of it", () => {
    const issues = scheduleIssues(
      [
        post("one", "2026-12-20"),
        post("two", "2026-12-10"),
        post("three", "2026-12-30"),
      ],
      series("one", "two", "three"),
      TODAY
    )
    expect(issues).toEqual([
      expect.objectContaining({ file: "two/en.mdx", level: "warning" }),
    ])
  })

  it("skips drafts when it orders a series", () => {
    const posts = [
      post("one", "2026-12-20", [], true),
      post("two", "2026-12-10"),
    ]
    expect(scheduleIssues(posts, series("one", "two"), TODAY)).toEqual([])
  })

  it("lets an older post link to a newer one once both are live", () => {
    const posts = [
      post("a", "2026-11-09", ["b"]),
      post("b", "2026-11-16"),
      post("c", "2026-11-20"),
      post("d", "2026-11-10"),
    ]
    expect(scheduleIssues(posts, series("c", "d"), TODAY)).toEqual([])
  })
})
