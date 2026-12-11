import { HttpError } from "@workspace/api"
import { useQueries, useQueryClient } from "@tanstack/react-query"
import { useWatch, type Control } from "react-hook-form"

import { documentsToCheck, type DocumentCheck } from "../lib/document-check"
import { documentCheckQuery } from "../queries/candidate-onboarding.queries"
import {
  DOCUMENTS,
  type DocumentField,
  type Values,
} from "../schemas/onboarding-form.schema"

export type CheckState =
  | { status: "checking" }
  | { status: "failed"; retryAfterMs: number | undefined; retry: () => void }
  | ({ status: "done" } & DocumentCheck)

export type DocumentChecks = ReturnType<typeof useDocumentChecks>

const FIELDS = ["notice_period_proof_type", ...DOCUMENTS] as const

/** Checks every attached letter; a letter that isn't what it claims blocks the form. */
export function useDocumentChecks(control: Control<Values>) {
  const queryClient = useQueryClient()
  const [proofType, ...files] = useWatch({ control, name: FIELDS })
  const docs = documentsToCheck({
    notice_period_proof_type: proofType,
    resignation_letter: files[0],
    experience_letter: files[1],
    present_offer: files[2],
  })
  const results = useQueries({ queries: docs.map(documentCheckQuery) })

  const byField: Partial<Record<DocumentField, CheckState>> = {}
  docs.forEach(({ field }, i) => {
    const result = results[i]
    if (!result) return
    byField[field] = result.data
      ? { status: "done", ...result.data }
      : result.isError
        ? {
            status: "failed",
            retryAfterMs:
              result.error instanceof HttpError
                ? result.error.retryAfterMs
                : undefined,
            retry: () => void result.refetch(),
          }
        : { status: "checking" }
  })

  const blocking = DOCUMENTS.filter((field) => {
    const check = byField[field]
    return check?.status === "done" && check.kind === "mismatch"
  })

  // waits for checks still running; a check that couldn't run doesn't block
  const settle = async () => {
    const settled = await Promise.allSettled(
      docs.map((doc) => queryClient.query(documentCheckQuery(doc)))
    )
    return docs
      .filter((_, i) => {
        const result = settled[i]
        return (
          result?.status === "fulfilled" && result.value.kind === "mismatch"
        )
      })
      .map(({ field }) => field)
  }

  return { byField, blocking, settle }
}
