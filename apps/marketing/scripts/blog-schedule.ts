import { createProcessor } from "@mdx-js/mdx"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"

import type { Series } from "../app/lib/blog/glossary.ts"
import type { Post } from "../app/lib/blog/post.ts"
import type { Issue } from "./blog-lint.ts"
import { walk } from "./mdx-tree.ts"

export type ScheduledPost = Pick<
  Post,
  "slug" | "lang" | "draft" | "publishedAt"
> & {
  file: string
  /** The posts it links to, as `<lang>/<slug>`. */
  links: readonly string[]
}

export interface FileIssue extends Issue {
  file: string
}

const processor = createProcessor({
  remarkPlugins: [remarkFrontmatter, remarkGfm],
})

const POST_LINK = /^\/([\w-]+)\/blogs\/([a-z0-9-]+)\/?(?:[?#].*)?$/

/** Every `/<lang>/blogs/<slug>` the body links to, as `<lang>/<slug>`. */
export function blogLinksOf(source: string): string[] {
  const links = new Set<string>()
  walk(processor.parse(source), (node) => {
    const match = node.type === "link" ? POST_LINK.exec(node.url ?? "") : null
    if (match) links.add(`${match[1]}/${match[2]}`)
  })
  return [...links]
}

/**
 * Posts that would break a later nightly build: a live page that links to a page not yet built
 * fails postbuild, so a post must never go live before a post it links to.
 */
export function scheduleIssues(
  posts: readonly ScheduledPost[],
  series: readonly Series[],
  today = new Date().toISOString().slice(0, 10)
): FileIssue[] {
  const byKey = new Map(
    posts.map((post) => [`${post.lang}/${post.slug}`, post])
  )
  const issues: FileIssue[] = []

  for (const post of posts) {
    if (post.draft) continue
    for (const key of post.links) {
      const target = byKey.get(key)
      if (!target) continue
      if (target.draft)
        issues.push({
          file: post.file,
          level: "error",
          message: `links to ${target.slug}, a draft; builds fail from ${post.publishedAt} until it's published`,
        })
      else if (
        target.publishedAt > post.publishedAt &&
        target.publishedAt > today
      )
        issues.push({
          file: post.file,
          level: "error",
          message: `links to ${target.slug}, published ${target.publishedAt}, after this post's ${post.publishedAt}; builds fail until then`,
        })
    }
  }

  for (const { id, lang, posts: slugs } of series) {
    const parts = slugs.flatMap((slug) => {
      const part = byKey.get(`${lang}/${slug}`)
      return part && !part.draft ? [part] : []
    })
    parts.slice(1).forEach((part, i) => {
      const before = parts[i]
      if (
        before &&
        part.publishedAt < before.publishedAt &&
        before.publishedAt > today
      )
        issues.push({
          file: part.file,
          level: "warning",
          message: `publishes ${part.publishedAt}, before ${before.slug} (${before.publishedAt}), which comes earlier in the ${id} series`,
        })
    })
  }
  return issues
}
