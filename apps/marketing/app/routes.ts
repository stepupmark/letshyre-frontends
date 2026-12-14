import type { RouteConfig } from "@react-router/dev/routes"
import { flatRoutes } from "@react-router/fs-routes"

import { blogBuild } from "./lib/blog/build.ts"
import { readiness } from "./lib/readiness.ts"

const OPTIONAL_BLOG_ROUTES = {
  page: "**/_site.*.blogs.page.*",
  tag: "**/_site.*.blogs.tags.*",
} as const

// React Router fails a build whose route has a loader but no prerendered path, which happens to
// these while few posts are live. Typegen and dev keep every route.
function emptyBlogRoutes(): string[] {
  if (!process.argv.includes("build")) return []
  const { previews, date } = blogBuild()
  const kinds = new Set(
    readiness(".", previews, date).routes.map((route) => route.kind)
  )
  return (["page", "tag"] as const)
    .filter((kind) => !kinds.has(kind))
    .map((kind) => OPTIONAL_BLOG_ROUTES[kind])
}

export default flatRoutes({
  ignoredRouteFiles: emptyBlogRoutes(),
}) satisfies RouteConfig
