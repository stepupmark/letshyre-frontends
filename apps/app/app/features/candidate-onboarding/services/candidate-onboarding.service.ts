import { HttpError, parseWith, payloadOf, xhrUpload } from "@workspace/api"
import { z } from "zod"

import { api } from "@/lib/api"

import {
  requestOf,
  toDocumentCheck,
  type DocumentToCheck,
} from "../lib/document-check"
import { documentCheckSchema } from "../schemas/candidate-onboarding.schema"

export async function uploadResume(
  file: File,
  onProgress: (fraction: number) => void,
  signal: AbortSignal
) {
  const form = new FormData()
  form.append("resume", file)
  const body = payloadOf(
    await xhrUpload(api, "user/v1/candidate_resume_ai/upload/", form, {
      onProgress,
      signal,
    })
  )
  const id = parseWith(
    z.looseObject({ job_id: z.union([z.string(), z.number()]) }),
    body
  ).job_id
  return String(id)
}

export const submitProfile = async (
  form: FormData,
  onProgress: (fraction: number) => void
) =>
  payloadOf(
    await xhrUpload(api, "user/v1/candidate_profile/", form, { onProgress })
  )

const rejectedSchema = z.object({ data: documentCheckSchema })

export async function verifyDocument(
  doc: DocumentToCheck,
  signal: AbortSignal
) {
  try {
    const body = await xhrUpload(
      api,
      "user/v1/verify_candidate_document/",
      requestOf(doc),
      { signal }
    )
    return toDocumentCheck(parseWith(documentCheckSchema, payloadOf(body)))
  } catch (error) {
    // a rejected document is a 400 with the verdict in data
    const rejected =
      error instanceof HttpError ? rejectedSchema.safeParse(error.body) : null
    if (rejected?.success) return toDocumentCheck(rejected.data.data)
    throw error
  }
}
