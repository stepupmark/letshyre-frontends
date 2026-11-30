import { HttpError, NetworkError, TimeoutError } from "@workspace/api"

export type SendErrorKind = "network" | "rateLimited" | "invalid" | "generic"

export const CONTACT_FIELDS = ["name", "email", "subject", "message"] as const
export type ContactField = (typeof CONTACT_FIELDS)[number]

/** What went wrong, which fields the backend rejected, and its own wording for anything else. */
export function describeSendError(error: unknown): {
  kind: SendErrorKind
  fields?: ContactField[]
  detail?: string
} {
  if (error instanceof NetworkError || error instanceof TimeoutError)
    return { kind: "network" }
  if (error instanceof HttpError) {
    if (error.status === 429) return { kind: "rateLimited" }
    if (error.status < 500) {
      // the backend writes English, so rejected fields get the page's own wording instead
      const fields = CONTACT_FIELDS.filter((name) => error.fieldErrors?.[name])
      if (fields.length) return { kind: "invalid", fields }
      // 4xx messages describe the input ("This domain is blocked"); 5xx ones are internals
      if (error.backendMessage)
        return { kind: "generic", detail: error.backendMessage }
    }
  }
  return { kind: "generic" }
}
