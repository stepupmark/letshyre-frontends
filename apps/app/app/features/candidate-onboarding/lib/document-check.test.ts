import { expect, it } from "vitest"

import { documentsToCheck, requestOf, toDocumentCheck } from "./document-check"

const pdf = (name: string) => new File(["%PDF"], name)

it("checks the proof letter as notice period proof, only with a proof type", () => {
  const values = {
    resignation_letter: null,
    experience_letter: pdf("experience.pdf"),
    present_offer: pdf("relieving.pdf"),
    notice_period_proof_type: "",
  } as const
  expect(documentsToCheck(values).map((doc) => doc.field)).toEqual([
    "experience_letter",
  ])

  expect(
    documentsToCheck({
      ...values,
      notice_period_proof_type: "Relieving Letter",
    }).map((doc) => doc.field)
  ).toEqual(["experience_letter", "present_offer"])

  const body = requestOf({
    field: "present_offer",
    file: values.present_offer,
    proofType: "Relieving Letter",
  })
  expect(body.get("notice_period_prof")).toBeInstanceOf(File)
  expect(body.get("notice_period_prof_type")).toBe("Relieving Letter")
  expect(body.has("present_offer")).toBe(false)
})

it("reads an unverified letter as a mismatch with what was found", () => {
  expect(
    toDocumentCheck({
      expected_doc_type: "RELIEVING_LETTER",
      detected_document_type: "experience_letter",
      verified: false,
    })
  ).toEqual({
    kind: "mismatch",
    expected: "RELIEVING_LETTER",
    detected: "EXPERIENCE_LETTER",
  })
  expect(
    toDocumentCheck({
      expected_doc_type: "RESIGNATION_LETTER",
      detected_document_type: "UNKNOWN",
      verified: false,
    })
  ).toMatchObject({ detected: null })
})
