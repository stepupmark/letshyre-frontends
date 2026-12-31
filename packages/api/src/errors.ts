export class ApiError extends Error {
  override name = "ApiError"
}

export class NetworkError extends ApiError {
  override name = "NetworkError"
}

export class TimeoutError extends ApiError {
  override name = "TimeoutError"
}

export class HttpError extends ApiError {
  override name = "HttpError"
  readonly status: number
  readonly code: string | undefined
  /** The backend's own message, when it sent one. Not always fit to show users. */
  readonly backendMessage: string | undefined
  /** DRF field errors as { field: "first message" }, for forms. */
  readonly fieldErrors: Record<string, string> | undefined
  /** Errors not tied to a field, like `data.error` or `non_field_errors`; often more specific than the message. */
  readonly reasons: string[]
  /** From the Retry-After header on a 429 or 503. */
  readonly retryAfterMs: number | undefined
  /** The parsed body, for endpoints that send a result with an error status. */
  readonly body: unknown

  constructor(status: number, body?: unknown, retryAfterMs?: number) {
    const { code, message } = readErrorBody(body)
    super(`HTTP ${status}${message ? `: ${message}` : ""}`)
    this.status = status
    this.code = code
    this.backendMessage = message
    this.fieldErrors = fieldErrorsOf(body)
    this.reasons = reasonsOf(body)
    this.retryAfterMs = retryAfterMs
    this.body = body
  }
}

export class ResponseShapeError extends ApiError {
  override name = "ResponseShapeError"
}

function readErrorBody(body: unknown): { code?: string; message?: string } {
  if (typeof body !== "object" || body === null) return {}
  const record = body as Record<string, unknown>
  const text = (key: string) =>
    typeof record[key] === "string" ? record[key] : undefined
  return {
    code: text("code") ?? text("error_code"),
    message: text("message") ?? text("detail") ?? text("error"),
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

// DRF sends { field: ["msg"] }, at the top level or under errors/data;
// custom serializers sometimes send a bare string
function fieldErrorsOf(body: unknown): Record<string, string> | undefined {
  if (!isRecord(body)) return undefined
  const source = [body.errors, body.data].find(isRecord) ?? body
  const errors: Record<string, string> = {}
  for (const [field, value] of Object.entries(source)) {
    // as a list, `code` is a form field (a coupon's) and not an error code
    const isCodeField = field === "code" && Array.isArray(value)
    if (
      !isCodeField &&
      ["code", "error_code", "message", "detail", "error", "success"].includes(
        field
      )
    )
      continue
    const first: unknown = Array.isArray(value) ? value[0] : value
    if (typeof first === "string") errors[field] = first
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}

// { data: { error: ["…"] } } carries the reason when the message is just "Validation failed."
function reasonsOf(body: unknown): string[] {
  if (!isRecord(body)) return []
  const reasons = [body, body.data, body.errors]
    .filter(isRecord)
    .flatMap((source) => [source.error, source.non_field_errors])
    .flatMap((value): unknown[] => (Array.isArray(value) ? value : [value]))
    .filter((value): value is string => typeof value === "string")
  return [...new Set(reasons)]
}
