import { useQuery } from "@tanstack/react-query"
import { getCreditPrice, getPublicPlans } from "@workspace/api/public"

import { api } from "@/lib/api"

export function usePricingQuery() {
  return useQuery({
    queryKey: ["pricing", "catalog"],
    queryFn: async ({ signal }) => {
      // Publish both prices together so a partial refresh cannot mix rates.
      const [plans, { costPerCredit }] = await Promise.all([
        getPublicPlans(api, { signal }),
        getCreditPrice(api, { signal }),
      ])
      return { plans, costPerCredit }
    },
  })
}
