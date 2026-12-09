import { describe, expect, it } from "vitest"

import { aggregateOffer, planOffers } from "./prices"
import { priceSnapshot } from "./prices.server"

describe("price snapshot", () => {
  it("reads through the API's parsers into plans with prices", () => {
    const snapshot = priceSnapshot()
    expect(snapshot.plans.map((plan) => plan.slug)).toEqual(
      expect.arrayContaining(["free", "pro", "business"])
    )
    expect(snapshot.costPerCredit).toBeGreaterThan(0)
  })

  it("offers each plan and per-credit top-ups without GST", () => {
    const snapshot = priceSnapshot()
    const offers = planOffers(snapshot, "https://example.test/en/pricing")
    expect(offers).toHaveLength(snapshot.plans.length + 1)
    expect(offers.at(-1)).toMatchObject({
      price: String(snapshot.costPerCredit),
      priceSpecification: { valueAddedTaxIncluded: false },
    })
    expect(aggregateOffer(snapshot)).toMatchObject({
      lowPrice: "0",
      offerCount: snapshot.plans.length,
    })
  })
})
