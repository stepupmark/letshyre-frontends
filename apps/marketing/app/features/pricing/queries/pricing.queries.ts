import { queryOptions, useQuery } from "@tanstack/react-query"
import { getCreditPrice, getPublicPlans } from "@workspace/api/public"
import { useLoaderData } from "react-router"

import { api } from "@/lib/api"
import type { PriceSnapshot } from "@/lib/prices"

// the http client already retries GETs that can succeed on a second try
const publicPlansQuery = () =>
  queryOptions({
    queryKey: ["pricing", "plans"],
    queryFn: ({ signal }) => getPublicPlans(api, { signal }),
  })

const creditPriceQuery = () =>
  queryOptions({
    queryKey: ["pricing", "creditPrice"],
    queryFn: ({ signal }) => getCreditPrice(api, { signal }),
  })

/** The build's price snapshot, so prices are in the HTML; stale from the start, so the API replaces it. */
const useSnapshot = () =>
  useLoaderData<{ prices?: PriceSnapshot } | undefined>()?.prices

export function usePublicPlans() {
  const snapshot = useSnapshot()
  return useQuery({
    ...publicPlansQuery(),
    initialData: snapshot?.plans,
    initialDataUpdatedAt: 0,
  })
}

export function useCreditPrice() {
  const snapshot = useSnapshot()
  return useQuery({
    ...creditPriceQuery(),
    initialData: snapshot && { costPerCredit: snapshot.costPerCredit },
    initialDataUpdatedAt: 0,
  })
}
