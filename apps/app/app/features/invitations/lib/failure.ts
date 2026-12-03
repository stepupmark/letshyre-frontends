import { errorKey, HttpError } from "@workspace/api"

const KEYS = {
  "errors.network": "failure.network",
  "errors.tooManyAttempts": "failure.busy",
  "errors.server": "failure.server",
} as const

type Known = keyof typeof KEYS

/** A refusal carries the server's own reason when it gave one. */
export function failureOf(error: unknown) {
  const key = errorKey(error, { fallback: "refused" })
  if (key in KEYS) return { key: KEYS[key as Known], reason: undefined }
  const reason =
    error instanceof HttpError
      ? (error.reasons[0] ??
        Object.values(error.fieldErrors ?? {})[0] ??
        error.backendMessage)
      : undefined
  return { key: "failure.refused" as const, reason }
}
