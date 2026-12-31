import { readTableParams } from "@workspace/api/table-params"
import { useUrlParams } from "@workspace/blocks/use-url-params"

import { NO_FILTERS, readFilters, writeFilters } from "../lib/filters"
import type { FilterChange } from "../types"

export function useUnlockedFilters() {
  const [search, setSearch] = useUrlParams()

  const update = (change: FilterChange) => {
    setSearch((prev) => {
      const current = readFilters(prev)
      const next = typeof change === "function" ? change(current) : change
      return writeFilters(prev, { ...current, ...next })
    })
  }

  return {
    filters: readFilters(search),
    table: readTableParams(search, { sortable: [] }),
    setSearch,
    update,
    clear: () => {
      update(NO_FILTERS)
    },
  }
}
