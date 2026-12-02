import { useEffect, useEffectEvent } from "react"
import type { FieldValues } from "react-hook-form"

import { liveErrors, type LiveErrorOptions, type LiveForm } from "@/lib/forms"

/** Clears a field's error as soon as its value is fixed, whatever control set it. */
export function useLiveErrors<T extends FieldValues>(
  form: LiveForm<T>,
  options: LiveErrorOptions<T> = {}
) {
  const current = useEffectEvent(() => options)
  useEffect(() => liveErrors(form, () => current()), [form])
}
