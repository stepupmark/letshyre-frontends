import { ApiError } from "./errors.ts"

/**
 * An API path with each value encoded as one segment, so an id taken from the URL can't climb to
 * another endpoint. Empty, "." and ".." values throw.
 */
export function apiPath(
  parts: TemplateStringsArray,
  ...values: (string | number)[]
): string {
  return parts.reduce(
    (path, part, i) =>
      path + part + (i < values.length ? segment(values[i]) : ""),
    ""
  )
}

function segment(value: string | number | undefined) {
  const text = String(value ?? "")
  if (text === "" || text === "." || text === "..")
    throw new ApiError(`Invalid path segment ${JSON.stringify(text)}`)
  return encodeURIComponent(text)
}
