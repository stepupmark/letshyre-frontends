import { apiPath, parseWith, payloadOf } from "@workspace/api"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

import { isShareId } from "../lib/shared-scorecard"
import { scorecardSchema, type Scorecard } from "../schemas/scorecard.schema"

const storageKey = (id: string) => `shared-scorecard:${id}`

// Each open of a link spends one of its limited views, so a refresh in the same
// tab replays the copy it already has instead of asking again.
function recall(id: string): Scorecard | undefined {
  try {
    const raw = sessionStorage.getItem(storageKey(id))
    if (!raw) return undefined
    const parsed = scorecardSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : undefined
  } catch {
    return undefined
  }
}

function remember(id: string, body: unknown) {
  try {
    sessionStorage.setItem(storageKey(id), JSON.stringify(body))
  } catch {
    /* a refresh will just spend another view */
  }
}

export const sharedScorecardQuery = (id: string) =>
  queryOptions({
    queryKey: ["shared-scorecard", id],
    queryFn: async () => {
      const body = payloadOf(
        await api.get(apiPath`user/v1/public/shared-candidate/${id}`, {
          auth: false,
        })
      )
      const report = parseWith(scorecardSchema, body)
      remember(id, body)
      return report
    },
    initialData: () => recall(id),
    enabled: isShareId(id),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
