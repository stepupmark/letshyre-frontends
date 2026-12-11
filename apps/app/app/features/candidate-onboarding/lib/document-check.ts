import type { z } from "zod"

import type { documentCheckSchema } from "../schemas/candidate-onboarding.schema"
import {
  shownDocuments,
  type DocumentField,
  type Values,
} from "../schemas/onboarding-form.schema"

const DOCUMENT_TYPES = [
  "RESIGNATION_LETTER",
  "EXPERIENCE_LETTER",
  "PRESENT_OFFER_LETTER",
  "RELIEVING_LETTER",
  "OFFER_LETTER",
  "NOTICE_PERIOD_PROOF",
] as const
export type DocumentType = (typeof DOCUMENT_TYPES)[number]

export interface DocumentToCheck {
  field: DocumentField
  file: File
  proofType: string
}

export type DocumentCheck =
  | { kind: "verified" }
  | {
      kind: "mismatch"
      expected: DocumentType | null
      detected: DocumentType | null
    }

// the form's proof slot is the API's notice period proof, sent with its type
export function requestOf({ field, file, proofType }: DocumentToCheck) {
  const form = new FormData()
  if (field === "present_offer") {
    form.append("notice_period_prof", file)
    form.append("notice_period_prof_type", proofType)
  } else {
    form.append(field, file)
  }
  return form
}

const typeOf = (value: string | null | undefined): DocumentType | null => {
  const type = value?.trim().toUpperCase()
  return DOCUMENT_TYPES.find((known) => known === type) ?? null
}

export const toDocumentCheck = (
  raw: z.infer<typeof documentCheckSchema>
): DocumentCheck =>
  raw.verified
    ? { kind: "verified" }
    : {
        kind: "mismatch",
        expected: typeOf(raw.expected_doc_type),
        detected: typeOf(raw.detected_document_type),
      }

export const fingerprint = (file: File) =>
  `${file.name}:${file.size}:${file.lastModified}`

export const documentsToCheck = (
  values: Pick<Values, DocumentField | "notice_period_proof_type">
): DocumentToCheck[] =>
  shownDocuments(values.notice_period_proof_type).flatMap((field) => {
    const file = values[field]
    return file instanceof File
      ? [{ field, file, proofType: values.notice_period_proof_type }]
      : []
  })
