import { apiPath, parseWith } from "@workspace/api"

import { api } from "@/lib/api"

import {
  jobDetailResponseSchema,
  jobsResponseSchema,
  jobsSummaryResponseSchema,
  type JobsAction,
  type JobsFilters,
} from "../schemas/jobs.schema"

export const jobsService = {
  async list(filters: JobsFilters, signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/jobs/", {
      query: { ...filters },
      signal,
    })
    return parseWith(jobsResponseSchema, data).data
  },

  async detail(id: string, signal?: AbortSignal) {
    const data = await api.get(apiPath`user/v1/admin/job-detail/${id}`, {
      signal,
    })
    return parseWith(jobDetailResponseSchema, data).data
  },

  async summary(signal?: AbortSignal) {
    const data = await api.get("user/v1/admin/jobs/dashboard/cards/", {
      signal,
    })
    return parseWith(jobsSummaryResponseSchema, data).data
  },

  async act(payload: JobsAction) {
    await api.post("user/v1/admin/bulk_approvals/job/", payload)
  },
}
