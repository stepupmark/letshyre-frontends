import { describe, expect, it } from "vitest"

import { companySchema } from "../schemas/company-profile.schema"
import {
  accountOf,
  hasBusinessProof,
  masked,
  missingOf,
  verificationOf,
} from "./company"

describe("hasBusinessProof", () => {
  const proof = (kyc: unknown) => hasBusinessProof(companySchema.parse({ kyc }))

  it("holds back an employer who hasn't named a proof of business", () => {
    expect(proof(null)).toBe(false)
    expect(proof({ company_name: "Acme Labs" })).toBe(false)
    expect(proof({ business_proof_type: null })).toBe(false)
    expect(proof({ business_proof_type: " " })).toBe(false)
  })

  it("lets in any proof type the API sends", () => {
    expect(proof({ business_proof_type: "udyam_registration_number" })).toBe(
      true
    )
    expect(proof({ business_proof_type: "pan_card" })).toBe(true)
  })
})

describe("verificationOf", () => {
  it("reads the review states the API sends", () => {
    expect(verificationOf("Approved")).toBe("verified")
    expect(verificationOf("verified")).toBe("verified")
    expect(verificationOf("REJECTED")).toBe("rejected")
    expect(verificationOf("submitted")).toBe("pending")
    expect(verificationOf(" ")).toBeNull()
    expect(verificationOf(null)).toBeNull()
  })
})

describe("accountOf", () => {
  it("joins first and last names when there is no full name", () => {
    expect(
      accountOf({
        first_name: "Neha",
        last_name: " Kapoor ",
        email: "neha@acme.test",
      })
    ).toEqual({ name: "Neha Kapoor", email: "neha@acme.test", phone: null })
  })
})

describe("companySchema", () => {
  it("reads the profile in the shape the API sends", () => {
    const company = companySchema.parse({
      id: "f75db61e",
      user: "f6b4e989-32a1-47d3-ada8-5898587bc17b",
      is_verified: false,
      open_jobs_posted: 3,
      total_jobs_posted: "5",
      kyc: {
        company_name: "Acme Labs",
        kyc_status: "Verified",
        reference: null,
      },
    })
    expect(company.kyc?.company_name).toBe("Acme Labs")
    expect(company.total_jobs_posted).toBe(5)
  })

  it("empties an odd field instead of failing the page", () => {
    const company = companySchema.parse({ kyc: { company_name: 42 } })
    expect(company.kyc?.company_name).toBeNull()
    expect(companySchema.parse({ kyc: [] }).kyc).toBeNull()
  })
})

describe("missingOf", () => {
  it("lists the editable details that are empty or blank", () => {
    expect(
      missingOf({
        company_logo: null,
        company_description: "  ",
        company_industry: "it",
        official_email: "hr@acme.test",
        company_address: "MG Road",
        company_website: null,
        linkedin_url: "",
      })
    ).toEqual(["company_logo", "company_description", "linkedin_url"])
  })
})

describe("masked", () => {
  it("keeps only the last four characters", () => {
    expect(masked("ABCDE1234F")).toBe("•••• 234F")
    expect(masked("12")).toBe("12")
  })
})
