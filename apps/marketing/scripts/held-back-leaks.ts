import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { heldBack } from "../app/lib/blog/held-back.ts"
import { mdxFiles } from "../app/lib/blog/read-posts.ts"
import { BLOG_DIR } from "../app/lib/readiness.ts"

const filesIn = (dir: string) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map(({ name }) => ({ name, data: readFileSync(join(dir, name)) }))

const digest = (data: Buffer) => createHash("sha256").update(data).digest("hex")

/** Posts not live on `date` that the built assets still name, or whose own files were copied there. */
export function heldBackLeaks(
  root: string,
  assetsDir: string,
  date: string
): string[] {
  const held = heldBack(mdxFiles(join(root, BLOG_DIR)), date)
  const built = filesIn(assetsDir)
  const copies = new Map(built.map(({ name, data }) => [digest(data), name]))
  const named = built
    .filter(({ name }) => name.endsWith(".js"))
    .flatMap(({ name, data }) =>
      held
        .filter((path) => data.includes(path))
        .map((path) => `${name} names ${path}`)
    )
  const copied = held
    .filter((path) => path.endsWith("/"))
    .flatMap((path) =>
      filesIn(join(root, path)).flatMap(({ name, data }) => {
        const copy = copies.get(digest(data))
        return copy ? [`${copy} is a copy of ${path}${name}`] : []
      })
    )
  return [...named, ...copied].map(
    (leak) => `unpublished post in the build: ${leak}`
  )
}
