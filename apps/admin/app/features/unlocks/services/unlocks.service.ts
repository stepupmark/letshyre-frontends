import { parseWith } from "@workspace/api"

import { api } from "@/lib/api"

import {
  unlockedProfilesResponseSchema,
  unlocksOverviewResponseSchema,
  type UnlockedProfilesFilters,
} from "../schemas/unlocks.schema"

export const unlocksService = {
  async overview(signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/unlocked_profiles/cards/", {
      signal,
    })
    return parseWith(unlocksOverviewResponseSchema, data).data
  },

  async list(filters: UnlockedProfilesFilters, signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/employer/unlocked-profiles/", {
      query: { ...filters },
      signal,
    })
    return parseWith(unlockedProfilesResponseSchema, data).data
  },
}
