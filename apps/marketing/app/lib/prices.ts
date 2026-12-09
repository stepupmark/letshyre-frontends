import type { Plan } from "@workspace/api/public"

import type { JsonLd } from "./seo/schema"

/** Prices as the API last answered, rendered until the live ones load (app/lib/price-snapshot.json). */
export interface PriceSnapshot {
  takenAt: string
  plans: Plan[]
  costPerCredit: number
  gstPercent: number
}

// prices on the site exclude GST, which checkout adds
const EX_GST = {
  "@type": "PriceSpecification",
  priceCurrency: "INR",
  valueAddedTaxIncluded: false,
}

/** An Offer per plan and one for credits bought one at a time. */
export const planOffers = (snapshot: PriceSnapshot, url: string): JsonLd[] => [
  ...snapshot.plans.map((plan) => ({
    "@type": "Offer",
    name: plan.name,
    price: String(plan.basePrice),
    priceCurrency: "INR",
    url,
    priceSpecification: { ...EX_GST, price: String(plan.basePrice) },
  })),
  {
    "@type": "Offer",
    name: "Credit top-up",
    priceCurrency: "INR",
    price: String(snapshot.costPerCredit),
    url,
    priceSpecification: {
      ...EX_GST,
      "@type": "UnitPriceSpecification",
      price: String(snapshot.costPerCredit),
      referenceQuantity: {
        "@type": "QuantitativeValue",
        value: 1,
        unitText: "credit",
      },
    },
  },
]

/** The price range across plans, for pages that name the product but not each plan. */
export function aggregateOffer(snapshot: PriceSnapshot): JsonLd {
  const prices = snapshot.plans.map((plan) => plan.basePrice)
  return {
    "@type": "AggregateOffer",
    priceCurrency: "INR",
    lowPrice: String(Math.min(...prices)),
    highPrice: String(Math.max(...prices)),
    offerCount: prices.length,
  }
}
