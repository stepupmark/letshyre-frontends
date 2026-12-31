import { expect, it } from "vitest"

import { revenueSummaryResponseSchema } from "./dashboard.schema"

it("keeps a real zero but never turns a missing or malformed figure into one", () => {
  const summary = revenueSummaryResponseSchema.parse({
    success: true,
    data: {
      total_revenue: "1842500.50",
      today_revenue: 0,
      weekly_revenue: null,
      monthly_revenue: "",
      avg_order_value: "n/a",
    },
  })
  expect(summary).toEqual({
    total_revenue: 1842500.5,
    today_revenue: 0,
    weekly_revenue: null,
    monthly_revenue: null,
    total_transactions: null,
    avg_order_value: null,
    total_credits_sold: null,
  })
})
