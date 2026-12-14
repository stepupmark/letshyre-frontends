import { describe, expect, it } from "vitest"

import {
  formatUdyam,
  isLinkedIn,
  isLinkedInAdmin,
  kycDocumentTypeOf,
  PIN_CODE,
  UDYAM,
} from "./company-ids"

describe("company ids", () => {
  it("reads the chosen proof from business_proof_type, or from kyc_document_type on older records", () => {
    expect(kycDocumentTypeOf({ business_proof_type: "gst_certificate" })).toBe(
      "gst"
    )
    expect(
      kycDocumentTypeOf({ business_proof_type: "certificate_of_incorporation" })
    ).toBe("incorporation")
    expect(
      kycDocumentTypeOf({ business_proof_type: "udyam_registration_number" })
    ).toBe("udyam")
    expect(
      kycDocumentTypeOf({ business_proof_type: "registration_certificate" })
    ).toBe("incorporation")
    expect(kycDocumentTypeOf({ business_proof_type: "udyam_number" })).toBe(
      "udyam"
    )
    expect(kycDocumentTypeOf({ kyc_document_type: "udyam" })).toBe("udyam")
    expect(
      kycDocumentTypeOf({ business_proof_type: null, kyc_document_type: null })
    ).toBeUndefined()
    expect(
      kycDocumentTypeOf({ business_proof_type: "pan_card" })
    ).toBeUndefined()
  })

  it("accepts well-formed PIN codes only", () => {
    expect(PIN_CODE.test("500081")).toBe(true)
    expect(PIN_CODE.test("050081")).toBe(false)
  })

  it("tidies a Udyam number however it was typed", () => {
    for (const typed of [
      "UDYAM-TS-02-0001234",
      "udyam-ts-02-0001234",
      "udyam ts 02 0001234",
      "UDYAMTS020001234",
      "  UDYAM/TS/02/0001234 ",
    ])
      expect(formatUdyam(typed)).toBe("UDYAM-TS-02-0001234")
  })

  it("leaves a malformed Udyam number for the check to reject", () => {
    for (const typed of [
      "UDYAM-TS-02-000123",
      "UDYAM-TS-02-00012345",
      "UDYAN-TS-02-0001234",
      "UDYAM-T5-02-0001234",
      "1234567890123456",
      "DL05A0000001",
    ])
      expect(UDYAM.test(formatUdyam(typed))).toBe(false)
  })

  it("takes linkedin.com and its country hosts, nothing else", () => {
    expect(isLinkedIn("https://in.linkedin.com/company/acme")).toBe(true)
    expect(isLinkedIn("https://linkedin.com.evil.io/company/acme")).toBe(false)
    expect(isLinkedIn("not a url")).toBe(false)
  })

  it("tells a page's admin address from its public one", () => {
    const page = "https://www.linkedin.com/company/acme"
    expect(isLinkedInAdmin(`${page}/admin/dashboard`)).toBe(true)
    expect(isLinkedInAdmin(page)).toBe(false)
    // a company may be called "admin"
    expect(isLinkedInAdmin("https://linkedin.com/company/admin")).toBe(false)
  })
})
