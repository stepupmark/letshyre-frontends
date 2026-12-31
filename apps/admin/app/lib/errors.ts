import {
  HttpError,
  NetworkError,
  ResponseShapeError,
  TimeoutError,
} from "@workspace/api"

const FALLBACK_MESSAGE = "Something went wrong. Please try again."
const NETWORK_MESSAGE =
  "Can't reach the server. Check your connection and try again."

// a one-word reason is an error code, not a sentence
const isSentence = (reason: string) => reason.trim().includes(" ")

function backendReason(error: HttpError) {
  const message = error.backendMessage
  const generic = !message || /^validation (failed|error)/i.test(message)
  return (
    error.reasons.find(isSentence) ??
    (generic
      ? Object.values(error.fieldErrors ?? {}).find(isSentence)
      : undefined) ??
    message
  )
}

export function getErrorMessage(
  error: unknown,
  fallback = FALLBACK_MESSAGE
): string {
  if (error instanceof HttpError)
    return error.status >= 500 ? fallback : (backendReason(error) ?? fallback)
  if (error instanceof NetworkError || error instanceof TimeoutError)
    return NETWORK_MESSAGE
  // a schema mismatch is our bug, its message means nothing to the user
  if (error instanceof ResponseShapeError) return fallback
  return error instanceof Error && error.message ? error.message : fallback
}
