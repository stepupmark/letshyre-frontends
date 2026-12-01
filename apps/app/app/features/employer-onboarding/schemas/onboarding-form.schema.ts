import { z } from "zod"

import { joinAddress as join } from "@/lib/address"
import {
  formatUdyam,
  isLinkedIn,
  isLinkedInAdmin,
  KYC_DOCUMENT_TYPES,
  PIN_CODE,
  UDYAM,
  type KycDocumentType,
} from "@/lib/company-ids"
import type { FileRules } from "@/lib/file-rules"
import { checkFile } from "@/lib/file-rules"

const MAX = 5 * 1024 * 1024

export const LOGO_RULES: FileRules = {
  accept: [".jpg", ".jpeg", ".png", ".webp"],
  maxBytes: MAX,
}
export const PROOF_RULES: FileRules = {
  accept: [".pdf", ".doc", ".docx"],
  maxBytes: MAX,
}

/** The one field that proves each option. */
export const PROOF = {
  gst: "gst_certificate",
  incorporation: "registration_certificate",
  udyam: "udyam_number",
} as const satisfies Record<KycDocumentType, string>

export const TEXT_FIELDS = [
  "company_name",
  "company_website",
  "official_email",
  "company_industry",
  "linkedin_url",
  "company_description",
  "kyc_document_type",
  "udyam_number",
  "address_line",
  "address_city",
  "address_state",
  "address_pin",
] as const

export const FILE_FIELDS = [
  "company_logo",
  "gst_certificate",
  "registration_certificate",
] as const

export const STEPS = {
  company: [
    "company_name",
    "company_industry",
    "company_logo",
    "company_description",
    "company_website",
    "linkedin_url",
    "official_email",
  ],
  kyc: [
    "kyc_document_type",
    "gst_certificate",
    "registration_certificate",
    "udyam_number",
    "address_line",
    "address_city",
    "address_state",
    "address_pin",
  ],
  overview: [],
} as const satisfies Record<
  string,
  readonly ((typeof TEXT_FIELDS)[number] | (typeof FILE_FIELDS)[number])[]
>

export type StepId = keyof typeof STEPS
type TextField = (typeof TEXT_FIELDS)[number]

export const MESSAGES = [
  "nameRequired",
  "nameMin",
  "nameMax",
  "websiteRequired",
  "website",
  "emailRequired",
  "email",
  "industry",
  "linkedinRequired",
  "linkedin",
  "linkedinDomain",
  "linkedinAdmin",
  "descriptionRequired",
  "description",
  "descriptionMax",
  "documentRequired",
  "gstCertificateRequired",
  "incorporationRequired",
  "udyamRequired",
  "udyam",
  "addressRequired",
  "address",
  "cityRequired",
  "city",
  "stateRequired",
  "state",
  "pinRequired",
  "pin",
  "logoRequired",
  "fileInvalid",
] as const
export type Messages = Record<(typeof MESSAGES)[number], string>

const isFile = (value: unknown): value is File => value instanceof File

export const makeSchema = (m: Messages) => {
  // the required message comes first, so an empty field never shows the format one
  const filled = (required: string) => z.string().trim().min(1, required)
  // proofs of the options not chosen are kept, so switching back restores them
  const proofFile = z
    .custom<File>(isFile, { message: m.fileInvalid, abort: false })
    .refine(
      (value) => !isFile(value) || checkFile(value, PROOF_RULES) === null,
      m.fileInvalid
    )
    .optional()
  // run even when other fields fail, so every missing proof shows on the first Continue
  const always = { when: () => true }

  const base = z.object({
    company_name: filled(m.nameRequired).min(2, m.nameMin).max(100, m.nameMax),
    company_website: filled(m.websiteRequired).pipe(z.url(m.website)),
    official_email: filled(m.emailRequired).pipe(z.email(m.email)),
    company_industry: z.string().min(1, m.industry),
    linkedin_url: filled(m.linkedinRequired).pipe(
      z
        .url(m.linkedin)
        .refine(isLinkedIn, m.linkedinDomain)
        .refine((value) => !isLinkedInAdmin(value), m.linkedinAdmin)
    ),
    company_description: filled(m.descriptionRequired)
      .min(500, m.description)
      .max(1000, m.descriptionMax),
    // the form starts with "" until a document is chosen
    kyc_document_type: z
      .enum(["", ...KYC_DOCUMENT_TYPES], m.documentRequired)
      .refine((value) => value.length > 0, m.documentRequired),
    gst_certificate: proofFile,
    registration_certificate: proofFile,
    udyam_number: z.string(),
    address_line: filled(m.addressRequired).min(5, m.address),
    address_city: filled(m.cityRequired).min(2, m.city),
    address_state: filled(m.stateRequired).min(2, m.state),
    address_pin: filled(m.pinRequired).regex(PIN_CODE, m.pin),
    // abort: false, or a missing logo would skip the proof checks below
    company_logo: z
      .custom<File>(isFile, { message: m.logoRequired, abort: false })
      .refine(
        (value) => !isFile(value) || checkFile(value, LOGO_RULES) === null,
        m.fileInvalid
      ),
  })

  type Input = z.input<typeof base>
  const udyam = (v: Input) => v.udyam_number.trim()
  const schema = base
    .refine((v) => v.kyc_document_type !== "gst" || isFile(v.gst_certificate), {
      ...always,
      path: ["gst_certificate"],
      message: m.gstCertificateRequired,
    })
    .refine(
      (v) =>
        v.kyc_document_type !== "incorporation" ||
        isFile(v.registration_certificate),
      {
        ...always,
        path: ["registration_certificate"],
        message: m.incorporationRequired,
      }
    )
    .refine((v) => v.kyc_document_type !== "udyam" || udyam(v) !== "", {
      ...always,
      path: ["udyam_number"],
      message: m.udyamRequired,
    })
    .refine(
      (v) =>
        v.kyc_document_type !== "udyam" ||
        udyam(v) === "" ||
        UDYAM.test(formatUdyam(udyam(v))),
      { ...always, path: ["udyam_number"], message: m.udyam }
    )

  return {
    schema,
    isComplete: (step: StepId, values: Input) => {
      const result = schema.safeParse(values)
      const fields: readonly string[] = STEPS[step]
      return (
        result.success ||
        !result.error.issues.some((issue) =>
          fields.includes(String(issue.path[0]))
        )
      )
    },
  }
}

export type Values = z.infer<ReturnType<typeof makeSchema>["schema"]>
export type Draft = Pick<Values, TextField>

export const joinAddress = (values: Partial<Values>) =>
  join({
    line: values.address_line,
    city: values.address_city,
    state: values.address_state,
    pin: values.address_pin,
  })
