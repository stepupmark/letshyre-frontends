import { useTranslation } from "@workspace/i18n/react"
import { useWatch, type Path, type UseFormReturn } from "react-hook-form"

import { PasswordRules } from "@/components/password-rules"
import { PasswordField } from "@/components/text-field"
import { checkOnBlur } from "@/lib/forms"

import type { PasswordValues } from "../../schemas/password.schema"

export function NewPasswordFields<T extends PasswordValues>({
  form,
  label,
}: {
  form: UseFormReturn<T>
  label: string
}) {
  const { t } = useTranslation("auth")
  const passwordName = "password" as Path<T>
  const confirmName = "confirm" as Path<T>
  const [password, confirm] = useWatch({
    control: form.control,
    name: [passwordName, confirmName],
  }) as [string, string]
  const { errors } = form.formState

  return (
    <>
      <PasswordField
        label={label}
        autoComplete="new-password"
        autoFocus
        error={errors.password?.message as string | undefined}
        hint={<PasswordRules password={password} />}
        {...checkOnBlur(form, passwordName)}
      />
      <PasswordField
        label={t("fields.confirmPassword")}
        autoComplete="new-password"
        valid={Boolean(confirm) && confirm === password}
        error={errors.confirm?.message as string | undefined}
        {...checkOnBlur(form, confirmName)}
      />
    </>
  )
}
