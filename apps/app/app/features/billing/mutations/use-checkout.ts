import { HttpError } from "@workspace/api"
import { readSession } from "@workspace/auth"
import { useTranslation } from "@workspace/i18n/react"
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"

import { useServerMessage } from "@/lib/api-error"
import { creditsQuery } from "@/lib/credits"

import { createOrder, verifyPayment } from "../services/billing.service"
import {
  INVOICES_KEY,
  invoicesQuery,
  quoteQuery,
} from "../queries/billing.queries"
import { type Order } from "../schemas/billing.schema"
import { type OrderRequest } from "../types"
import { toPaise, type CheckoutItem } from "../lib/checkout"
import {
  clearPendingPayment,
  loadPendingPayment,
  savePendingPayment,
} from "../lib/pending-payment"
import {
  loadRazorpay,
  openRazorpay,
  RazorpayLoadError,
  type RazorpaySuccess,
} from "../lib/razorpay"

export type Notice =
  | { kind: "cancelled" | "priceChanged" | "blocked" }
  | { kind: "failed" | "error"; detail: string | null }

interface Payment {
  order: Order
  proof: RazorpaySuccess
}

export type Stage =
  | { name: "review"; notice?: Notice }
  | { name: "paying" | "razorpay" }
  | { name: "verifying" | "paid" | "unconfirmed"; payment: Payment }

const BRAND = "#266FFF"

function prefill() {
  const session = readSession()
  if (session.status !== "signed-in") return {}
  const user = session.user as Record<string, unknown>
  const pick = (...keys: string[]) =>
    keys.map((key) => user[key]).find((v) => typeof v === "string" && v)
  return Object.fromEntries(
    Object.entries({
      name: pick("full_name", "name"),
      email: pick("email"),
      contact: pick("phone_number", "phone"),
    }).filter(([, value]) => value)
  )
}

const failureOf = (error: unknown): Notice =>
  error instanceof RazorpayLoadError
    ? { kind: "blocked" }
    : {
        kind: "error",
        detail:
          error instanceof HttpError ? (error.backendMessage ?? null) : null,
      }

/** review → paying → razorpay → verifying → paid | unconfirmed. Closing Razorpay goes back to review. */
export function useCheckout(item: CheckoutItem) {
  const { t } = useTranslation("billing")
  const serverMessage = useServerMessage()
  const queryClient = useQueryClient()
  const [coupon, setCoupon] = useState<string | null>(null)
  const [resumed] = useState(() => {
    const pending = loadPendingPayment()
    return pending?.checkout === item.key ? pending : null
  })
  const [stage, setStage] = useState<Stage>(() =>
    resumed ? { name: "verifying", payment: resumed } : { name: "review" }
  )
  const placed = useRef<{ signature: string; order: Order } | null>(null)
  const paying = useRef(false)

  const base: OrderRequest = { planId: item.planId, credits: item.credits }
  const quote = useQuery({
    ...quoteQuery({ ...base, coupon }),
    placeholderData: keepPreviousData,
  })
  const applied = coupon && quote.data?.coupon?.applied ? coupon : null
  const busy = stage.name === "paying" || stage.name === "verifying"

  useEffect(() => {
    void loadRazorpay().catch(() => undefined)
  }, [])

  // closing the tab mid-verification would leave the payment unconfirmed
  useEffect(() => {
    if (stage.name !== "verifying") return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => {
      window.removeEventListener("beforeunload", warn)
    }
  }, [stage.name])

  // a refused verify may still have credited the payment, e.g. one verified before a reload
  const credited = async ({ order, proof }: Payment) => {
    try {
      const { results } = await queryClient.query({
        ...invoicesQuery(1),
        staleTime: 0,
      })
      return results.some(
        (invoice) =>
          invoice.id === order.purchase_id ||
          invoice.reference === proof.razorpay_payment_id
      )
    } catch {
      return false
    }
  }

  const confirm = async (payment: Payment) => {
    setStage({ name: "verifying", payment })
    // charged but not yet credited: a reload must still be able to retry
    savePendingPayment({ checkout: item.key, ...payment })
    try {
      await verifyPayment(payment.proof, payment.order)
    } catch {
      if (!(await credited(payment))) {
        setStage({ name: "unconfirmed", payment })
        return
      }
    }
    clearPendingPayment()
    setStage({ name: "paid", payment })
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: creditsQuery().queryKey }),
      queryClient.invalidateQueries({ queryKey: INVOICES_KEY }),
    ])
  }

  const retried = useRef(false)
  useEffect(() => {
    if (!resumed || retried.current) return
    retried.current = true
    void confirm(resumed)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the payment found on load
  }, [resumed])

  const pay = async () => {
    const shown = quote.data
    if (paying.current || !shown || quote.isPlaceholderData) return
    paying.current = true
    const total = toPaise(shown.total)
    const request = { ...base, coupon: applied }
    const signature = [request.planId, request.credits, applied, total].join(
      "|"
    )
    setStage({ name: "paying" })

    try {
      const razorpay = loadRazorpay()
      razorpay.catch(() => undefined)
      // paying again after closing Razorpay reuses the order instead of leaving one behind each time
      if (placed.current?.signature !== signature)
        placed.current = { signature, order: await createOrder(request) }
      const { order } = placed.current

      if (toPaise(order.amount) !== total) {
        placed.current = null
        await queryClient.invalidateQueries({
          queryKey: quoteQuery({ ...base, coupon }).queryKey,
        })
        setStage({ name: "review", notice: { kind: "priceChanged" } })
        return
      }

      const Razorpay = await razorpay
      setStage({ name: "razorpay" })
      const result = await openRazorpay(Razorpay, {
        key: order.razorpay_key,
        order_id: order.order_id,
        currency: order.currency,
        name: "LetsHyre",
        description: t("checkout.razorpay", { count: base.credits }),
        prefill: prefill(),
        notes: { purchase_id: order.purchase_id },
        theme: { color: BRAND },
      })

      if (!result.paid) {
        setStage({
          name: "review",
          notice: result.failed
            ? { kind: "failed", detail: result.failure }
            : { kind: "cancelled" },
        })
        return
      }
      placed.current = null
      await confirm({ order, proof: result.proof })
    } catch (error) {
      setStage({ name: "review", notice: failureOf(error) })
    } finally {
      paying.current = false
    }
  }

  return {
    quote,
    coupon: applied,
    rejected:
      coupon && quote.data?.coupon && !quote.data.coupon.applied
        ? serverMessage(quote.data.coupon.error, t("checkout.coupon.rejected"))
        : null,
    stage,
    busy,
    pay: () => void pay(),
    applyCoupon: (code: string | null) => {
      setCoupon(code)
      setStage({ name: "review" })
    },
    retryConfirm: () => {
      if (stage.name === "unconfirmed") void confirm(stage.payment)
    },
  }
}

export type Checkout = ReturnType<typeof useCheckout>
