import { toDateTimeLocal } from "@/lib/format"

import type {
  Coupon,
  CouponFormValues,
  CouponPayload,
} from "../schemas/coupons.schema"

export const EMPTY_COUPON: CouponFormValues = {
  code: "",
  discount_type: "flat",
  discount_value: "",
  usage_limit: "",
  start_date: "",
  end_date: "",
}

export function toCouponFormValues(coupon: Coupon): CouponFormValues {
  return {
    code: coupon.code,
    discount_type: coupon.discount_type,
    discount_value: coupon.discount_value,
    usage_limit: String(coupon.usage_limit),
    start_date: toDateTimeLocal(coupon.start_date),
    end_date: toDateTimeLocal(coupon.end_date),
  }
}

// the input has no seconds, so a time nobody changed goes back exactly as it came
const toApiDate = (value: string, original: string | undefined) =>
  original && toDateTimeLocal(original) === value
    ? original
    : new Date(value).toISOString()

export function toCouponPayload(
  values: CouponFormValues,
  coupon?: Coupon
): CouponPayload {
  return {
    code: values.code.toUpperCase(),
    discount_type: values.discount_type,
    discount_value: values.discount_value,
    usage_limit: Number(values.usage_limit),
    start_date: toApiDate(values.start_date, coupon?.start_date),
    end_date: toApiDate(values.end_date, coupon?.end_date),
  }
}
