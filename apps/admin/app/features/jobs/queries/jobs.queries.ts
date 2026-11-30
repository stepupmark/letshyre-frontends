import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import type { JobsFilters } from "../schemas/jobs.schema"
import { jobsService } from "../services/jobs.service"

const PENDING: JobsFilters = { page: 1, is_pending: true }

export const jobsKeys = {
  all: ["jobs"] as const,
  list: (filters: JobsFilters) => [...jobsKeys.all, "list", filters] as const,
  detail: (id: string) => [...jobsKeys.all, "detail", id] as const,
  summary: () => [...jobsKeys.all, "summary"] as const,
}

export const jobsQueries = {
  list: (filters: JobsFilters) =>
    queryOptions({
      queryKey: jobsKeys.list(filters),
      queryFn: ({ signal }) => jobsService.list(filters, signal),
      placeholderData: keepPreviousData,
    }),
  // the same request as the jobs page filtered to pending review
  pendingCount: () =>
    queryOptions({
      queryKey: jobsKeys.list(PENDING),
      queryFn: ({ signal }) => jobsService.list(PENDING, signal),
      select: (data) => data.count,
      staleTime: 30_000,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: jobsKeys.detail(id),
      queryFn: ({ signal }) => jobsService.detail(id, signal),
    }),
  summary: () =>
    queryOptions({
      queryKey: jobsKeys.summary(),
      queryFn: ({ signal }) => jobsService.summary(signal),
      staleTime: 30_000,
    }),
}
