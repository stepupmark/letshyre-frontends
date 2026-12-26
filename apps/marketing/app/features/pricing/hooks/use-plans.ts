import {
  mergePlans,
  PLANS,
  sharedRate,
  usePriceStatus,
  type PriceStatus,
} from "@workspace/pricing"
import { useLoaderData } from "react-router"

import type { PriceSnapshot } from "@/lib/prices"

import { usePricingQuery } from "../queries/pricing.queries"

export type Pricing = ReturnType<typeof usePlans>

export function usePlans() {
  const snapshot = useLoaderData<{ prices?: PriceSnapshot } | undefined>()
    ?.prices
  const query = usePricingQuery()
  const state = usePriceStatus(query)
  let status: PriceStatus = state.status
  if (query.isPaused) status = "offline"
  else if (query.isRefetchError) status = "error"

  const initial = status === "loading" && query.errorUpdateCount === 0
  const prices = initial
    ? snapshot
    : status === "ready"
      ? query.data
      : undefined
  const plans = prices ? mergePlans(prices.plans) : PLANS
  const costPerCredit = prices?.costPerCredit ?? null
  if (prices) status = "ready"
  return {
    ...state,
    status,
    plans,
    costPerCredit,
    rate: sharedRate(plans) === costPerCredit ? costPerCredit : null,
  }
}
