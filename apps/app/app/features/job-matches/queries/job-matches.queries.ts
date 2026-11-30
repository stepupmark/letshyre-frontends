import { apiPath, parseWith, payloadOf } from "@workspace/api"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

import { matchScore } from "../lib/job-matches"
import { matchesSchema } from "../schemas/job-matches.schema"

export const MATCHES_KEY = ["employer", "matches"] as const

// best match first; the API doesn't promise an order
export const matchesQuery = (jobId: string, appliedOnly: boolean) =>
  queryOptions({
    queryKey: [...MATCHES_KEY, jobId, { appliedOnly }],
    queryFn: async () => {
      const data = parseWith(
        matchesSchema,
        payloadOf(
          await api.get(apiPath`user/v1/employer_job_ai/matching/${jobId}/`, {
            query: { applied_only: appliedOnly, engine: "v2" },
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
    staleTime: 60_000,
  })
