import { useTranslation } from "@workspace/i18n/react"
import { Check } from "lucide-react"
import { useWatch, type Path, type UseFormReturn } from "react-hook-form"

import { PasswordField } from "@/components/text-field"
import { checkOnBlur } from "@/lib/forms"

import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  PASSWORD_RULES,
  type PasswordRule,
  type PasswordValues,
} from "../../schemas/password.schema"

const RULES = Object.keys(PASSWORD_RULES) as PasswordRule[]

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
  const passwordField = checkOnBlur(form, passwordName)
  const { errors } = form.formState

  return (
    <>
      <PasswordField
        label={label}
        autoComplete="new-password"
        autoFocus
        error={errors.password?.message as string | undefined}
        hint={
          <span role="list" className="flex flex-wrap gap-1.5 pt-1">
            {RULES.map((rule) => {
              const met = PASSWORD_RULES[rule](password)
              const range = { min: PASSWORD_MIN, max: PASSWORD_MAX }
              return (
                <span
                  key={rule}
                  role="listitem"
                  data-met={met}
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs tabular-nums transition-colors data-[met=true]:border-transparent data-[met=true]:bg-success-muted data-[met=true]:text-success motion-reduce:transition-none"
                >
                  {met && (
                    <Check
                      aria-hidden="true"
                      strokeWidth={2.5}
                      className="size-3 shrink-0"
                    />
                  )}
                  <span aria-hidden="true">
                    {t(`passwordRules.short.${rule}`, range)}
                  </span>
                  <span className="sr-only">
                    {t(`passwordRules.${rule}`, range)}
                  </span>
                </span>
              )
            })}
          </span>
        }
        {...passwordField}
        onChange={(event) => {
          void passwordField.onChange(event)
          if (form.getFieldState(confirmName).error)
            void form.trigger(confirmName)
        }}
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
