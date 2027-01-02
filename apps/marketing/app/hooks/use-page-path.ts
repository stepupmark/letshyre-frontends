import { DEFAULT_LOCALE, localePath } from "@workspace/i18n"
import { useLocale } from "@workspace/i18n/react"

import { PAGES, type PageId } from "@/lib/pages"

import { usePublished } from "./use-published"

/** The URL to link a page at: the English page where this locale doesn't have it yet. */
export function usePagePath() {
  const lang = useLocale()
  const published = usePublished()

  return (id: PageId) =>
    localePath(published(id) ? lang : DEFAULT_LOCALE, PAGES[id].path)
}
