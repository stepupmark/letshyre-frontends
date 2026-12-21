import { type Catalogs, readinessFrom } from "@workspace/i18n/node"

import { PAGES, type PageId, pageNamespaces, withoutReplaced } from "./pages.ts"

export function catalogReadiness(catalogs: Catalogs) {
  const ids = Object.keys(PAGES) as PageId[]
  const ready = readinessFrom(catalogs, {
    ...Object.fromEntries(ids.map((id) => [id, pageNamespaces(id)])),
    assistant: ["assistant"],
    blogTools: ["blogTools"],
  })
  return {
    pages: withoutReplaced(new Map(ids.map((id) => [id, ready.get(id) ?? []]))),
    assistant: ready.get("assistant") ?? [],
    blogTools: ready.get("blogTools") ?? [],
  }
}
