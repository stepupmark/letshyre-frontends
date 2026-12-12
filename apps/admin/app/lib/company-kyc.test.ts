import { expect, test } from "vitest"

import {
  companyKycSchema,
  hasKycProof,
  kycDocuments,
  kycDocumentType,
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

test("reads the chosen proof from business_proof_type", () => {
  const gst = kyc({
    business_proof_type: "gst_certificate",
    gst_certificate: FILE,
  })
  expect(kycDocumentType(gst)).toBe("GST certificate")
  expect(labels(gst)).toEqual(["GST certificate"])
  expect(hasKycProof(gst)).toBe(true)

  const incorporation = kyc({ business_proof_type: "registration_certificate" })
  expect(labels(incorporation)).toEqual(["Certificate of incorporation"])
  expect(hasKycProof(incorporation)).toBe(false)

  const udyam = kyc({
    business_proof_type: "udyam_number",
    udyam_number: "UDYAM-KA-03-0004521",
  })
  expect(kycDocumentType(udyam)).toBe("Udyam registration number")
  expect(hasKycProof(udyam)).toBe(true)

  expect(kycDocumentType(kyc({ business_proof_type: "pan_card" }))).toBe(
    "pan_card"
  )
})

test("an application with no chosen proof shows what it has", () => {
  expect(labels(kyc({ address_proof: FILE }))).toEqual(["Address proof"])
  expect(hasKycProof(kyc({ pan_number: "AABCN1234F" }))).toBe(true)
  expect(hasKycProof(kyc({}))).toBe(false)
})
