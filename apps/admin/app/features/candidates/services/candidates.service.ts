import { apiPath, parseWith } from "@workspace/api"

import { api } from "@/lib/api"

import {
  candidateProfileResponseSchema,
  candidateSummaryResponseSchema,
  candidatesResponseSchema,
  industriesSchema,
  type CandidateFilters,
} from "../schemas/candidates.schema"

export const candidatesService = {
  async list(filters: CandidateFilters, signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/candidates/", {
      query: { ...filters },
      signal,
    })
    return parseWith(candidatesResponseSchema, data).data
  },

  async profile(id: string, signal?: AbortSignal) {
    const data = await api.get(
      apiPath`user/v1/admin/candidate_profile/${id}/`,
      { signal }
    )
    return parseWith(candidateProfileResponseSchema, data).data
  },

  async industries(signal?: AbortSignal) {
    const data = await api.get("user/v1/industries/list/", { signal })
    return parseWith(industriesSchema, data)
  },

  async summary(signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/candidate/dashboard/cards/", {
      signal,
    })
    return parseWith(candidateSummaryResponseSchema, data).data
  },
}
