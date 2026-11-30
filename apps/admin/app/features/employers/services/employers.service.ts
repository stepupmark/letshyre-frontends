import { apiPath, parseWith } from "@workspace/api"

import { api } from "@/lib/api"

import {
  employerResponseSchema,
  employerSummaryResponseSchema,
  employersResponseSchema,
} from "../schemas/employers.schema"

export const employersService = {
  async list(page: number, signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/employers/", {
      query: { page },
      signal,
    })
    return parseWith(employersResponseSchema, data).data
  },

  async detail(id: string, signal?: AbortSignal) {
    const data = await api.get(apiPath`user/v1/admin/employer_detail/${id}/`, {
      signal,
    })
    return parseWith(employerResponseSchema, data).data
  },

  async summary(signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/employer/cards/", {
      signal,
    })
    return parseWith(employerSummaryResponseSchema, data).data
  },
}
