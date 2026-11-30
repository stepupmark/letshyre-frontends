import { acknowledge, parseWith, payloadOf } from "@workspace/api"

import { api } from "@/lib/api"

import type { Order } from "../schemas/billing.schema"
import { orderSchema } from "../schemas/billing.schema"
import type { OrderRequest, RazorpayProof } from "../types"

export const createOrder = async ({ planId, credits, coupon }: OrderRequest) =>
  parseWith(
    orderSchema,
    payloadOf(
      await api.post("payment/v1/create_razorpay_order/", {
        tokens: credits,
        ...(planId && { plan_id: planId }),
        ...(coupon && { coupon_code: coupon }),
      })
    )
  )

// only `success: true` counts as paid; an empty or unreadable reply stays unconfirmed
export async function verifyPayment(proof: RazorpayProof, order: Order) {
  acknowledge(
    await api.post("payment/v1/verify_razorpay_order/", {
      ...proof,
      purchase_id: order.purchase_id,
    })
  )
}
