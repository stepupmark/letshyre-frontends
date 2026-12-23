import { HttpError, normalizeMessage } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"

type Reason =
  | { key: "validation.tooLong"; max: string }
  | { key: "validation.tooShort"; min: string }
  | {
      key:
        | "validation.required"
        | "validation.unique"
        | "validation.email"
        | "validation.url"
        | "validation.fileType"
        | "validation.expired"
        | "validation.limit"
        | "upload.failedTooLarge"
    }

/** What a backend sentence says, where the app has its own translated wording for it. */
function reasonOf(message: string, code?: string): Reason | undefined {
  const text = normalizeMessage(message) ?? ""
  if (
    code === "required" ||
    code === "blank" ||
    /^this field (is required|may not be blank)$/.test(text)
  )
    return { key: "validation.required" }
  if (code === "unique" || /already (exists|registered)/.test(text))
    return { key: "validation.unique" }
  const max = /no more than (\d+) characters/.exec(text)?.[1]
  if (max) return { key: "validation.tooLong", max }
  const min = /at least (\d+) characters/.exec(text)?.[1]
  if (min) return { key: "validation.tooShort", min }
  if (/^enter a valid email( address)?$/.test(text))
    return { key: "validation.email" }
  if (/^enter a valid url$/.test(text)) return { key: "validation.url" }
  if (/^file extension .+ is not allowed/.test(text))
    return { key: "validation.fileType" }
  if (/\b(file|image)\b.*\b(too (large|big)|exceeds)\b/.test(text))
    return { key: "upload.failedTooLarge" }
  // "invalid or expired" names two causes, so it isn't safe to pick one
  if (/\bor\b/.test(text)) return undefined
  if (/\bexpired\b/.test(text) && !/\bnot expired\b/.test(text))
    return { key: "validation.expired" }
  if (/\blimit (has been |was )?(reached|exceeded)\b/.test(text))
    return { key: "validation.limit" }
  return undefined
}

/**
 * The backend writes English only. An English page shows its message as it is. Other languages show
 * the app's own wording: the known reason, or `fallback` with the English text on a second line,
 * which `ErrorText` marks as English.
 */
export function useServerMessage() {
  const { t, i18n } = useTranslation("common")
  return (
    message: string | null | undefined,
    fallback: string,
    code?: string
  ) => {
    const text = message?.replace(/\s+/g, " ").trim()
    if (!text) return fallback
    if (i18n.language === "en") return text
    const reason = reasonOf(text, code)
    return reason ? t(reason.key, { ...reason }) : `${fallback}\n${text}`
  }
}

export function useApiError() {
  const { t, i18n } = useTranslation("common")
  const serverMessage = useServerMessage()
  return (error: unknown) => {
    const http = error instanceof HttpError ? error : undefined
    const entries = Object.entries(http?.fieldErrors ?? {})
    const code = entries.length === 1 ? http?.code : undefined
    const fields = Object.fromEntries(
      entries.map(([name, message]) => [
        name,
        serverMessage(message, t("validation.invalid"), code),
      ])
    )
    // a 5xx message describes the server, which is no help on a translated page
    const internal = i18n.language !== "en" && (http?.status ?? 0) >= 500
    return {
      fields,
      detail: (fallback: string) =>
        serverMessage(internal ? null : http?.backendMessage, fallback),
    }
  }
}
