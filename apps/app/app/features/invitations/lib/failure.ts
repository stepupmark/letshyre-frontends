import { errorKey, HttpError } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"

import { useServerMessage } from "@/lib/api-error"

const KEYS = {
  "errors.network": "failure.network",
  "errors.tooManyAttempts": "failure.busy",
  "errors.server": "failure.server",
} as const

type Known = keyof typeof KEYS

export function useInvitationFailure() {
  const { t } = useTranslation("invitations")
  const serverMessage = useServerMessage()
  return (error: unknown) => {
    const key = errorKey(error, { fallback: "refused" })
    if (key in KEYS) return t(KEYS[key as Known])
    const reason =
      error instanceof HttpError
        ? (error.reasons[0] ??
          Object.values(error.fieldErrors ?? {})[0] ??
          error.backendMessage)
        : undefined
    return serverMessage(reason, t("failure.refused"))
  }
}
