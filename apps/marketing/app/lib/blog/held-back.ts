// Node only. A glob bundles every file it matches, so without this a production build would ship
// the text and images of posts whose pages it leaves out.

import type { Plugin } from "vite"

import { isLive } from "./list.ts"
import { parsePost } from "./post.ts"

type Files = readonly (readonly [string, string])[]

/** What a build dated `date` must not ship: whole post folders, and single translations. */
export function heldBack(files: Files, date: string): string[] {
  const posts = files.map(([file, source]) => parsePost(file, source))
  const live = posts.filter((post) => isLive(post, date))
  const liveSlugs = new Set(live.map((post) => post.slug))
  return [
    ...new Set(
      posts
        .filter((post) => !live.includes(post))
        .map((post) =>
          liveSlugs.has(post.slug)
            ? `/content/blog/${post.slug}/${post.lang}.mdx`
            : `/content/blog/${post.slug}/`
        )
    ),
  ]
}

const POST_GLOB = /"\/content\/blog\/\*\/[^"]+",?/g

/** Adds the held-back posts as exclusions to every `import.meta.glob([…])` over the posts. */
export function withoutHeldBack(code: string, held: readonly string[]): string {
  const exclusions = held.map((path) =>
    JSON.stringify(`!${path}${path.endsWith("/") ? "**" : ""}`)
  )
  return code.replace(
    POST_GLOB,
    (glob) => `${glob.replace(/,$/, "")}, ${exclusions.join(", ")},`
  )
}

export function holdBackPosts(held: readonly string[]): Plugin {
  return {
    name: "hold-back-posts",
    // before Vite expands the globs
    enforce: "pre",
    transform(code, id) {
      if (!held.length || !id.endsWith(".ts") || id.includes("node_modules"))
        return undefined
      if (!code.includes("import.meta.glob")) return undefined
      const next = withoutHeldBack(code, held)
      return next === code ? undefined : { code: next, map: null }
    },
  }
}
