import { useEffect, useEffectEvent } from "react"

/**
 * Moves back when a page past the end comes back empty: its last row went, or the URL was edited.
 * The API answers some of those with an error instead, so `toFirst` offers a way out.
 */
export function usePageInRange(
  page: number,
  pages: number,
  empty: boolean,
  onParams: (change: { page: number }) => void
) {
  const pastEnd = page > 1 && empty
  const moveBack = useEffectEvent(() => {
    onParams({ page: Math.max(1, Math.min(pages, page - 1)) })
  })
  useEffect(() => {
    if (pastEnd) moveBack()
  }, [pastEnd])

  const toFirst = () => {
    onParams({ page: 1 })
  }
  return { pastEnd, toFirst: page > 1 ? toFirst : undefined }
}
