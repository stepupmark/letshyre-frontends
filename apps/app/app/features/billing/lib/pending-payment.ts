import { z } from "zod"

import { currentOwner } from "@/lib/account-data"

import { orderSchema } from "../schemas/billing.schema"

// sessionStorage: a reload in this tab resumes the payment, another tab or account never sees it
const KEY = "checkout:pending"

const pendingSchema = z.object({
  owner: z.string().min(1),
  checkout: z.string().min(1),
  order: orderSchema,
  proof: z.object({
    razorpay_payment_id: z.string().min(1),
    razorpay_order_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  }),
})

export type PendingPayment = Omit<z.infer<typeof pendingSchema>, "owner">

export function savePendingPayment(payment: PendingPayment) {
  const owner = currentOwner()
  if (!owner) return
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...payment, owner }))
  } catch {
    /* without storage the retry lasts until the dialog closes */
  }
}

export function loadPendingPayment(): PendingPayment | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    const parsed = raw ? pendingSchema.safeParse(JSON.parse(raw)) : null
    if (!parsed?.success || parsed.data.owner !== currentOwner()) return null
    const { owner: _owner, ...payment } = parsed.data
    return payment
  } catch {
    return null
  }
}

export function clearPendingPayment() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* empty */
  }
}
