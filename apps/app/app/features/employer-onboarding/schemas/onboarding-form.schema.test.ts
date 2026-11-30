import { describe, expect, it } from "vitest"

import {
  FILE_FIELDS,
  makeSchema,
  STEPS,
  TEXT_FIELDS,
  type Messages,
} from "./onboarding-form.schema"

// each message is its own key, so the test can tell which one fired
const { schema, isComplete } = makeSchema(
  new Proxy({} as Messages, { get: (_, key) => String(key) })
)

const KYC: readonly string[] = STEPS.kyc

const pdf = (name: string) =>
  new File(["%PDF-1.4"], name, { type: "application/pdf" })

// the company step is left empty; only the kyc step's messages are read
const kyc = {
  company_name: "",
  company_website: "",
  official_email: "",
  company_industry: "",
  linkedin_url: "",
  company_description: "",
  kyc_document_type: "",
  udyam_number: "",
  address_line: "12 Hitech City",
  address_city: "Hyderabad",
  address_state: "Telangana",
  address_pin: "500081",
}

const messages = (values: Partial<Record<string, unknown>>) => {
  const result = schema.safeParse({ ...kyc, ...values })
  if (result.success) return {}
  return Object.fromEntries(
    result.error.issues
      .filter((issue) => KYC.includes(String(issue.path[0])))
      .toReversed()
      .map((issue) => [issue.path.join("."), issue.message])
  )
}

describe("onboarding kyc step", () => {
  it("asks for a document type first, and for nothing else of the proof", () => {
    expect(messages({})).toEqual({ kyc_document_type: "documentRequired" })
  })

  it("asks for the proof of the chosen document only", () => {
    expect(messages({ kyc_document_type: "gst" })).toEqual({
      gst_certificate: "gstCertificateRequired",
    })
    expect(messages({ kyc_document_type: "incorporation" })).toEqual({
      registration_certificate: "incorporationRequired",
    })
    expect(messages({ kyc_document_type: "udyam" })).toEqual({
      udyam_number: "udyamRequired",
    })
  })

  it("ignores what was added for a document no longer chosen", () => {
    expect(
      messages({
        kyc_document_type: "gst",
        gst_certificate: pdf("gst.pdf"),
        udyam_number: "not a number",
      })
    ).toEqual({})
    expect(
      isComplete("kyc", {
        ...kyc,
        kyc_document_type: "incorporation",
        gst_certificate: pdf("gst.pdf"),
      } as never)
    ).toBe(false)
  })

  it("takes a Udyam number typed loosely, but not a malformed one", () => {
    expect(
      messages({
        kyc_document_type: "udyam",
        udyam_number: "udyam ts 02 0001234",
      })
    ).toEqual({})
    expect(
      messages({
        kyc_document_type: "udyam",
        udyam_number: "UDYAM-TS-02-000123",
      })
    ).toEqual({ udyam_number: "udyam" })
  })

  it("rejects a proof file of the wrong type", () => {
    expect(
      messages({
        kyc_document_type: "gst",
        gst_certificate: new File(["x"], "gst.png"),
      })
    ).toEqual({ gst_certificate: "fileInvalid" })
  })
})

describe("onboarding fields", () => {
  // a file listed as text would be saved to localStorage and come back as {}
  it("puts every field on exactly one step, as either text or a file", () => {
    expect(
      [...STEPS.company, ...STEPS.kyc, ...STEPS.overview].toSorted()
    ).toEqual([...TEXT_FIELDS, ...FILE_FIELDS].toSorted())
  })
})
