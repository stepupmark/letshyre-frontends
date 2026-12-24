import { mergePlans, PLANS, usePriceStatus } from "@workspace/pricing"

import { useCreditPrice, usePublicPlans } from "../queries/pricing.queries"

export function usePlans() {
  const query = usePublicPlans()
  const status = usePriceStatus(query)
  return { ...status, plans: query.data ? mergePlans(query.data) : PLANS }
}

export function useCreditCost() {
  const query = useCreditPrice()
  return {
    ...usePriceStatus(query),
    costPerCredit: query.data?.costPerCredit ?? null,
  }
}
