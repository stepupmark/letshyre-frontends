import { safeUrl } from "@workspace/api"
import { z } from "zod"

import type { ViewerDocument } from "@/components/document-viewer"
import { id, text } from "@/lib/schemas"

export const KYC_STATUSES = ["Pending", "Verified", "Rejected"] as const
export type KycStatus = (typeof KYC_STATUSES)[number]

export const companyKycSchema = z.object({
  id,
  employer: z.union([z.string(), z.number()]).nullish(),
  company_name: text,
  company_logo: text,
  company_website: text,
  website_url: text,
  company_description: text,
  company_industry: text,
  business_proof_type: text,
  kyc_document_type: text,
  udyam_number: text,
  // before 2026-12 employers gave all three numbers instead of one proof
  company_registration_number: text,
  gst_number: text,
  pan_number: text,
  company_address: text,
  official_email: text,
  linkedin_url: text,
  verified_by: text,
  verification_remarks: text,
  kyc_status: z.string().nullish(),
  created_at: text,
  registration_certificate: text,
  gst_certificate: text,
  address_proof: text,
})

export type CompanyKyc = z.infer<typeof companyKycSchema>

/** Who decided the request; a bare id says nothing to a reader, so it's left out. */
export function reviewerName(kyc: CompanyKyc | undefined) {
  const name = kyc?.verified_by?.trim()
  return name && !/^(\d+|[\da-f]{8}-[\da-f-]{27})$/i.test(name) ? name : null
}

const INCORPORATION = "Certificate of incorporation"
const GST = "GST certificate"

const DOCUMENT_TYPES: Partial<Record<string, string>> = {
  gst: GST,
  incorporation: INCORPORATION,
  udyam: "Udyam registration number",
}

// older applications name the proof's own field, or only have kyc_document_type
const BUSINESS_PROOF: Partial<Record<string, string>> = {
  gst_certificate: "gst",
  certificate_of_incorporation: "incorporation",
  udyam_registration_number: "udyam",
  registration_certificate: "incorporation",
  udyam_number: "udyam",
}

const chosenProof = (kyc: CompanyKyc) =>
  kyc.business_proof_type
    ? (BUSINESS_PROOF[kyc.business_proof_type] ?? kyc.business_proof_type)
    : kyc.kyc_document_type

/** The proof of business the employer chose; an unknown type shows as sent. */
export const kycDocumentType = (kyc: CompanyKyc) => {
  const type = chosenProof(kyc)
  return type ? (DOCUMENT_TYPES[type] ?? type) : null
}

/** The files that count as proof: the chosen one, listed even when it is missing. */
export function kycDocuments(kyc: CompanyKyc): ViewerDocument[] {
  const incorporation = {
    label: INCORPORATION,
    url: kyc.registration_certificate,
  }
  const gst = { label: GST, url: kyc.gst_certificate }

  switch (chosenProof(kyc)) {
    case "gst":
      return [gst]
    case "incorporation":
      return [incorporation]
    case "udyam":
      return []
    // older applications chose no proof, so anything they uploaded is shown
    default:
      return [
        incorporation,
        gst,
        { label: "Address proof", url: kyc.address_proof },
      ].filter((doc) => doc.url)
  }
}

/** `proves` names the document a number is checked against, where there is one. */
export const registrationNumbers = (kyc: CompanyKyc) =>
  [
    { label: "Udyam number", value: kyc.udyam_number },
    {
      label: "Registration number",
      value: kyc.company_registration_number,
      proves: INCORPORATION,
    },
    { label: "GST number", value: kyc.gst_number, proves: GST },
    { label: "PAN", value: kyc.pan_number },
  ].filter((number) => number.value)

export type RegistrationNumber = ReturnType<typeof registrationNumbers>[number]

/** A company page's /admin/ address opens only for that company's own admins. */
export function isLinkedInAdminLink(href: string | null | undefined) {
  const url = safeUrl(href, { bareDomains: true })
  if (!url) return false
  const { hostname, pathname } = new URL(url)
  return (
    /(^|\.)linkedin\.com$/i.test(hostname) &&
    /^\/(company|school|showcase)\/[^/]+\/admin(\/|$)/i.test(pathname)
  )
}

export function hasKycProof(kyc: CompanyKyc) {
  const uploaded = kycDocuments(kyc).some((doc) => safeUrl(doc.url))

  switch (chosenProof(kyc)) {
    case "gst":
    case "incorporation":
      return uploaded
    case "udyam":
      return Boolean(kyc.udyam_number)
    default:
      return uploaded || registrationNumbers(kyc).length > 0
  }
}
