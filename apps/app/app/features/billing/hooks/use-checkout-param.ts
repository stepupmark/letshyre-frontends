import { useState } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router"

import { CHECKOUT, NEXT, employerNext } from "../lib/checkout"
import { loadPendingPayments } from "../lib/pending-payment"

export function useCheckoutParam() {
  const [search, setSearch] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  // payments left unconfirmed by a reload reopen their checkouts to retry, one after another
  const [resumed, setResumed] = useState(() =>
    loadPendingPayments().map((payment) => payment.checkout)
  )
  const key = search.get(CHECKOUT) ?? resumed[0] ?? null

  const open = (checkout: string) => {
    setSearch(
      (prev) => {
        const params = new URLSearchParams(prev)
        params.set(CHECKOUT, checkout)
        return params
      },
      { preventScrollReset: true, state: { checkout: true } }
    )
  }

  // back closes a checkout opened here; a link from elsewhere just drops the param
  const close = () => {
    setResumed((keys) => keys.filter((other) => other !== key))
    if ((location.state as { checkout?: boolean } | null)?.checkout) {
      void navigate(-1)
      return
    }
    setSearch(
      (prev) => {
        const params = new URLSearchParams(prev)
        params.delete(CHECKOUT)
        return params
      },
      { replace: true, preventScrollReset: true }
    )
  }

  return {
    key,
    next: employerNext(search.get(NEXT)),
    open,
    close,
  }
}
