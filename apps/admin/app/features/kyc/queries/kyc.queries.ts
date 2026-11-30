import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import type { KycStatus } from "@/lib/company-kyc"

import { kycService } from "../services/kyc.service"

export const kycKeys = {
  all: ["kyc"] as const,
  list: (page: number, status: KycStatus) =>
    [...kycKeys.all, "list", { page, status }] as const,
  detail: (id: string) => [...kycKeys.all, "detail", id] as const,
}

export const kycQueries = {
  list: (page: number, status: KycStatus) =>
    queryOptions({
      queryKey: kycKeys.list(page, status),
      queryFn: ({ signal }) => kycService.list(page, status, signal),
      placeholderData: keepPreviousData,
    }),
  // shares the cache with the first page of the Pending tab
  pendingCount: () =>
    queryOptions({
      queryKey: kycKeys.list(1, "Pending"),
      queryFn: ({ signal }) => kycService.list(1, "Pending", signal),
      select: (data) => data.count,
      staleTime: 30_000,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: kycKeys.detail(id),
      queryFn: ({ signal }) => kycService.detail(id, signal),
    }),
}
