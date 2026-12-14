/** Indian business identifiers and the web addresses companies give us. */

export const PIN_CODE = /^[1-9][0-9]{5}$/

/** The proofs of business an employer can give, one of them. */
export const KYC_DOCUMENT_TYPES = ["gst", "incorporation", "udyam"] as const
export type KycDocumentType = (typeof KYC_DOCUMENT_TYPES)[number]

/** The field that carries each proof. */
export const BUSINESS_PROOF = {
  gst: "gst_certificate",
  incorporation: "registration_certificate",
  udyam: "udyam_number",
} as const satisfies Record<KycDocumentType, string>

/** The business_proof_type sent for each proof. */
export const BUSINESS_PROOF_TYPE = {
  gst: "gst_certificate",
  incorporation: "certificate_of_incorporation",
  udyam: "udyam_registration_number",
} as const satisfies Record<KycDocumentType, string>

/** The proof an employer chose. Older records name its field, or only have kyc_document_type. */
export const kycDocumentTypeOf = (kyc: {
  business_proof_type?: string | null
  kyc_document_type?: string | null
}) =>
  KYC_DOCUMENT_TYPES.find(
    (id) =>
      BUSINESS_PROOF_TYPE[id] === kyc.business_proof_type ||
      BUSINESS_PROOF[id] === kyc.business_proof_type ||
      id === kyc.kyc_document_type
  )

// UDYAM, state code, district code, serial
export const UDYAM = /^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$/

/** "udyam ts 02 0001234" → "UDYAM-TS-02-0001234"; anything else comes back trimmed and upper-cased. */
export const formatUdyam = (value: string) => {
  const parts = /^UDYAM([A-Z]{2})([0-9]{2})([0-9]{7})$/.exec(
    value.toUpperCase().replace(/[^A-Z0-9]/g, "")
  )
  return parts
    ? `UDYAM-${parts[1]}-${parts[2]}-${parts[3]}`
    : value.trim().toUpperCase()
}

// country hosts too, like in.linkedin.com
export const isLinkedIn = (value: string) => {
  try {
    return /(^|\.)linkedin\.com$/i.test(new URL(value).hostname)
  } catch {
    return false
  }
}

// a page's /admin/ address opens only for that company's own admins
export const isLinkedInAdmin = (value: string) =>
  isLinkedIn(value) &&
  /^\/(company|school|showcase)\/[^/]+\/admin(\/|$)/i.test(
    new URL(value).pathname
  )

/** "acme.in" → "https://acme.in", so people needn't type the scheme. */
export const withScheme = (value: string) =>
  value && !/^https?:\/\//i.test(value) ? `https://${value}` : value

/** Keeps the ends readable: ABCDE1234F → ABC•••••4F. */
export const mask = (value: string, keep = 3) =>
  value.length <= keep + 2
    ? value
    : `${value.slice(0, keep)}${"•".repeat(value.length - keep - 2)}${value.slice(-2)}`
