import { useEffect } from "react"
import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import { HttpError } from "@workspace/api"

/** Puts the API's field errors under their inputs; `fields` maps API names to form names. */
export function useFieldErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  error: unknown,
  fields: Record<string, Path<T>>
) {
  useEffect(() => {
    if (!(error instanceof HttpError) || error.status >= 500) return
    for (const [name, message] of Object.entries(error.fieldErrors ?? {})) {
      const field = fields[name]
      if (field) setError(field, { type: "server", message })
    }
  }, [setError, error, fields])
}
