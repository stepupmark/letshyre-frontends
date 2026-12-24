// @vitest-environment jsdom
import { expect, it } from "vitest"

import {
  clearPendingPayment,
  loadPendingPayments,
  savePendingPayment,
} from "./pending-payment"

const payment = (id: string) => ({
  checkout: `${id}-credits`,
  order: {
    razorpay_key: "rzp_test",
    order_id: `order_${id}`,
    amount: 100,
    currency: "INR",
    purchase_id: id,
  },
  proof: {
    razorpay_payment_id: `pay_${id}`,
    razorpay_order_id: `order_${id}`,
    razorpay_signature: "s",
  },
})

it("keeps every unconfirmed payment until its own order is confirmed", () => {
  localStorage.setItem("user", JSON.stringify({ id: 1, role: "Employer" }))
  savePendingPayment(payment("25"))
  savePendingPayment(payment("50"))
  savePendingPayment(payment("50"))
  expect(loadPendingPayments()).toEqual([payment("25"), payment("50")])

  clearPendingPayment("order_50")
  expect(loadPendingPayments()).toEqual([payment("25")])

  localStorage.setItem("user", JSON.stringify({ id: 2, role: "Employer" }))
  expect(loadPendingPayments()).toEqual([])
})
