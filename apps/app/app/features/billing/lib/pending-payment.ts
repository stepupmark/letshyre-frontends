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

type Row = z.infer<typeof pendingSchema>

function read(): Row[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]")
    // older builds kept a single payment, not a list
    return [saved].flat().flatMap((item) => {
      const row = pendingSchema.safeParse(item)
      return row.success ? [row.data] : []
    })
  } catch {
    return []
  }
}

function write(rows: Row[]) {
  try {
    if (rows.length) sessionStorage.setItem(KEY, JSON.stringify(rows))
    else sessionStorage.removeItem(KEY)
  } catch {
    /* without storage the retry lasts until the dialog closes */
  }
}

const without = (orderId: string) =>
  read().filter((row) => row.order.order_id !== orderId)

export function savePendingPayment(payment: PendingPayment) {
  const owner = currentOwner()
  if (!owner) return
  write([...without(payment.order.order_id), { ...payment, owner }])
}

export function loadPendingPayments(): PendingPayment[] {
  const current = currentOwner()
  return read()
    .filter((row) => row.owner === current)
    .map(({ owner: _owner, ...payment }) => payment)
}

export const clearPendingPayment = (orderId: string) => {
  write(without(orderId))
}
