import { HttpError, normalizeMessage } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"

export function serverText(language: string, message?: string | null) {
  return language === "en" && message?.trim() ? message.trim() : undefined
}

function fieldKey(message: string, code?: string) {
  const reason = normalizeMessage(message)
  if (
    code === "required" ||
    code === "blank" ||
    reason === "this field is required" ||
    reason === "this field may not be blank"
  )
    return "validation.required"
  if (
    code === "unique" ||
    reason?.includes("already exists") ||
    reason?.includes("already registered")
  )
    return "validation.unique"
  return "validation.invalid"
}

export function useApiError() {
  const { t, i18n } = useTranslation("common")
  return (error: unknown) => {
    const http = error instanceof HttpError ? error : undefined
    const entries = Object.entries(http?.fieldErrors ?? {})
    const fields = Object.fromEntries(
      entries.map(
        ([name, message]) =>
          [
            name,
            serverText(i18n.language, message) ??
              t(
                fieldKey(message, entries.length === 1 ? http?.code : undefined)
              ),
          ] as const
      )
    )
    return { fields, detail: serverText(i18n.language, http?.backendMessage) }
  }
}
