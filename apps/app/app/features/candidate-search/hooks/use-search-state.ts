import { useUrlParams } from "@workspace/blocks/use-url-params"

import { NO_FILTERS, readParams, writeParams } from "../lib/params"
import type { SearchChange } from "../types"

const SELECTED = "candidate"

export function useSearchState() {
  const [url, setUrl] = useUrlParams()

  const update = (change: SearchChange) => {
    setUrl(
      (prev) => {
        const next = writeParams(prev, change)
        next.delete(SELECTED)
        return next
      },
      { replace: !("page" in change) }
    )
  }

  const select = (key: string | null) => {
    setUrl(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (key) next.set(SELECTED, key)
        else next.delete(SELECTED)
        return next
      },
      { replace: true }
    )
  }

  return {
    params: readParams(url),
    selected: url.get(SELECTED),
    update,
    select,
    clearFilters: () => {
      update(NO_FILTERS)
    },
  }
}
