import { useTranslation } from "@workspace/i18n/react"
import { Check } from "lucide-react"

import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  PASSWORD_RULES,
  type PasswordRule,
} from "@/lib/password"

const RULES = Object.keys(PASSWORD_RULES) as PasswordRule[]

/** The rules a new password must meet, ticked as it meets them. Needs the "auth" namespace. */
export function PasswordRules({ password }: { password: string }) {
  const { t } = useTranslation("auth")
  return (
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
            <span className="sr-only">{t(`passwordRules.${rule}`, range)}</span>
          </span>
        )
      })}
    </span>
  )
}
