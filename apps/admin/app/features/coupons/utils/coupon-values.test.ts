import { describe, expect, it } from "vitest"

import { couponFormSchemaFor, type Coupon } from "../schemas/coupons.schema"
import { toCouponFormValues, toCouponPayload } from "./coupon-values"

const COUPON: Coupon = {
  id: "4",
  code: "DIWALI",
  discount_type: "flat",
  discount_value: "500.00",
  usage_limit: 200,
  used_count: 132,
  start_date: "2025-10-01T00:00:00Z",
  end_date: "2025-10-31T23:59:59Z",
}

const values = toCouponFormValues(COUPON)

const messages = (coupon: Coupon | undefined, changes: object) =>
  couponFormSchemaFor(coupon)
    .safeParse({ ...values, ...changes })
    .error?.issues.map((issue) => issue.message)

describe("coupon rules", () => {
  it("doesn't let the limit drop below the times already used", () => {
    expect(messages(COUPON, { usage_limit: "131" })).toEqual([
      "Already used 132 times",
    ])
    expect(messages(COUPON, { usage_limit: "132" })).toBeUndefined()
  })

  it("needs a new coupon to end in the future, but still edits an expired one", () => {
    expect(messages(undefined, {})).toEqual(["Must be in the future"])
    expect(messages(COUPON, {})).toBeUndefined()
  })
})

it("sends a date nobody changed exactly as it came", () => {
  const payload = toCouponPayload(
    { ...values, start_date: "2025-10-02T09:30" },
    COUPON
  )
  expect(payload.end_date).toBe("2025-10-31T23:59:59Z")
  expect(payload.start_date).toBe(new Date("2025-10-02T09:30").toISOString())
})
