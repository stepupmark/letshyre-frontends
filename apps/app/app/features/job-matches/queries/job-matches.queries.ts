import { apiPath, parseWith, payloadOf } from "@workspace/api"
import { queryOptions, type QueryClient } from "@tanstack/react-query"

import { api } from "@/lib/api"

import { matchScore, withUnlocked } from "../lib/job-matches"
import { matchesSchema, type Matches } from "../schemas/job-matches.schema"

const MATCHES_KEY = ["employer", "matches"] as const

// the API reads every interview before it answers, which can take minutes
const MATCHING_TIMEOUT_MS = 5 * 60_000

// best match first; the API doesn't promise an order
export const matchesQuery = (jobId: string) =>
  queryOptions({
    queryKey: [...MATCHES_KEY, jobId],
    queryFn: async () => {
      const data = parseWith(
        matchesSchema,
        payloadOf(
          await api.get(apiPath`user/v1/employer_job_ai/matching/${jobId}/`, {
            query: { applied_only: false, engine: "v2" },
            timeoutMs: MATCHING_TIMEOUT_MS,
            retries: 0,
          })
        )
      )
      return {
        ...data,
        matches: [...data.matches].sort(
          (a, b) => matchScore(b) - matchScore(a)
        ),
      }
    },
    // too slow to run again each time the employer comes back to the tab
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: false,
  })

// an unlock is written into the cached lists, because rebuilding one is slow
export const markUnlocked = async (
  queryClient: QueryClient,
  candidateId: string,
  count: number
) => {
  // a refresh already running could answer with the state from before
  await queryClient.cancelQueries({
    queryKey: MATCHES_KEY,
    predicate: (query) => query.state.data !== undefined,
  })
  queryClient.setQueriesData<Matches>(
    { queryKey: MATCHES_KEY },
    (data) =>
      data && {
        ...data,
        matches: data.matches.map((match) =>
          match.candidate_id === candidateId
            ? withUnlocked(match, count)
            : match
        ),
      }
  )
}
