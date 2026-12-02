import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "@workspace/i18n/react"
import { useForm, type DefaultValues, type FieldValues } from "react-hook-form"
import type { z } from "zod"

import { useLiveErrors } from "@/hooks/use-live-errors"
import type { LiveErrorOptions } from "@/lib/forms"

type AuthT = ReturnType<typeof useTranslation<"auth">>["t"]

export function useAuthForm<In extends FieldValues, Out extends FieldValues>(
  schema: (t: AuthT) => z.ZodType<Out, In>,
  defaultValues: DefaultValues<In>,
  live?: LiveErrorOptions<In>
) {
  const { t } = useTranslation("auth")
  const form = useForm<In, unknown, Out>({
    resolver: zodResolver(schema(t)),
    defaultValues,
    mode: "onSubmit",
  })
  useLiveErrors(form, live)
  return { form, t }
}
