import { expect, test } from "vitest"

import {
  companyKycSchema,
  hasKycProof,
  kycDocuments,
  type CompanyKyc,
} from "./company-kyc"

const kyc = (fields: Partial<CompanyKyc>) =>
  companyKycSchema.parse({ id: 1, ...fields })

const FILE = "https://files.example.com/proof.pdf"
const labels = (record: CompanyKyc) => kycDocuments(record).map((d) => d.label)

test("only the chosen proof counts, even when other files are on record", () => {
  const record = kyc({
    kyc_document_type: "gst",
    registration_certificate: FILE,
  })
  expect(labels(record)).toEqual(["GST certificate"])
  expect(hasKycProof(record)).toBe(false)

  const udyam = kyc({ kyc_document_type: "udyam", gst_certificate: FILE })
  expect(labels(udyam)).toEqual([])
  expect(hasKycProof(udyam)).toBe(false)
  expect(hasKycProof({ ...udyam, udyam_number: "UDYAM-KA-03-0004521" })).toBe(
    true
  )
})

test("an application with no chosen proof shows what it has", () => {
  expect(labels(kyc({ address_proof: FILE }))).toEqual(["Address proof"])
  expect(hasKycProof(kyc({ pan_number: "AABCN1234F" }))).toBe(true)
  expect(hasKycProof(kyc({}))).toBe(false)
})
