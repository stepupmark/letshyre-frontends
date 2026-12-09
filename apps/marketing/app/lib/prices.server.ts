import { parseCreditPrice, parsePublicPlans } from "@workspace/api/public"

import type { PriceSnapshot } from "./prices"
import snapshot from "./price-snapshot.json"

/** Read through the API's own parsers, so a snapshot the API couldn't have sent fails the build. */
export function priceSnapshot(): PriceSnapshot {
  return {
    takenAt: snapshot.takenAt,
    plans: parsePublicPlans(snapshot.plans),
    costPerCredit: parseCreditPrice(snapshot.creditPrice).costPerCredit,
    gstPercent: Number(snapshot.creditPrice.data.gst_percent),
  }
}
