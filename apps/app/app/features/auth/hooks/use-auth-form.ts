import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "@workspace/i18n/react"
import { useForm, type DefaultValues, type FieldValues } from "react-hook-form"
import type { z } from "zod"

type AuthT = ReturnType<typeof useTranslation<"auth">>["t"]

export function useAuthForm<In extends FieldValues, Out extends FieldValues>(
  schema: (t: AuthT) => z.ZodType<Out, In>,
  defaultValues: DefaultValues<In>
) {
  const { t } = useTranslation("auth")
  const form = useForm<In, unknown, Out>({
    resolver: zodResolver(schema(t)),
    defaultValues,
    mode: "onSubmit",
  })
  return { form, t }
}
