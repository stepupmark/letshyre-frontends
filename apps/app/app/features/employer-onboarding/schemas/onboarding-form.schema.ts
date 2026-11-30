import { z } from "zod"

import { joinAddress as join } from "@/lib/address"
import { CIN, GSTIN, isLinkedIn, PAN, PIN_CODE } from "@/lib/company-ids"
import type { FileRules } from "@/lib/file-rules"
import { checkFile } from "@/lib/file-rules"

const MAX = 5 * 1024 * 1024

export const LOGO_RULES: FileRules = {
  accept: [".jpg", ".jpeg", ".png", ".webp"],
  maxBytes: MAX,
}
const DOCUMENT: FileRules = {
  accept: [".pdf", ".doc", ".docx"],
  maxBytes: MAX,
}

export const TEXT_FIELDS = [
  "company_name",
  "company_website",
  "official_email",
  "company_industry",
  "linkedin_url",
  "company_description",
  "company_registration_number",
  "pan_number",
  "gst_number",
  "address_line",
  "address_city",
  "address_state",
  "address_pin",
] as const

export const FILE_FIELDS = [
  "company_logo",
  "registration_certificate",
  "gst_certificate",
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
    "company_registration_number",
    "pan_number",
    "gst_number",
    "address_line",
    "address_city",
    "address_state",
    "address_pin",
    "registration_certificate",
    "gst_certificate",
  ],
  overview: [],
} as const satisfies Record<
  string,
  readonly ((typeof TEXT_FIELDS)[number] | (typeof FILE_FIELDS)[number])[]
>

export type StepId = keyof typeof STEPS
type TextField = (typeof TEXT_FIELDS)[number]
type FileField = (typeof FILE_FIELDS)[number]
export type KycDocument = Exclude<FileField, "company_logo">

export const KYC_DOCUMENTS: { name: KycDocument; rules: FileRules }[] = [
  { name: "registration_certificate", rules: DOCUMENT },
  { name: "gst_certificate", rules: DOCUMENT },
]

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
  "descriptionRequired",
  "description",
  "descriptionMax",
  "registrationRequired",
  "registration",
  "panRequired",
  "pan",
  "gstRequired",
  "gst",
  "gstPan",
  "addressRequired",
  "address",
  "cityRequired",
  "city",
  "stateRequired",
  "state",
  "pinRequired",
  "pin",
  "logoRequired",
  "fileRequired",
  "fileInvalid",
] as const
export type Messages = Record<(typeof MESSAGES)[number], string>

/** A GSTIN carries the PAN in characters 3–12, so a typo in either shows here. */
const gstMatchesPan = (v: { pan_number: string; gst_number: string }) =>
  v.gst_number.trim().slice(2, 12) === v.pan_number.trim()

export const makeSchema = (m: Messages) => {
  const file = (rules: FileRules, required = m.fileRequired) =>
    z
      // abort: false, or a missing document would skip the GSTIN check
      .custom<File>((value) => value instanceof File, {
        message: required,
        abort: false,
      })
      .refine(
        (value) => !(value instanceof File) || checkFile(value, rules) === null,
        m.fileInvalid
      )
  // the required message comes first, so an empty field never shows the format one
  const filled = (required: string) => z.string().trim().min(1, required)

  const base = z.object({
    company_name: filled(m.nameRequired).min(2, m.nameMin).max(100, m.nameMax),
    company_website: filled(m.websiteRequired).pipe(z.url(m.website)),
    official_email: filled(m.emailRequired).pipe(z.email(m.email)),
    company_industry: z.string().min(1, m.industry),
    linkedin_url: filled(m.linkedinRequired).pipe(
      z.url(m.linkedin).refine(isLinkedIn, m.linkedinDomain)
    ),
    company_description: filled(m.descriptionRequired)
      .min(500, m.description)
      .max(1000, m.descriptionMax),
    company_registration_number: filled(m.registrationRequired).regex(
      CIN,
      m.registration
    ),
    pan_number: filled(m.panRequired).regex(PAN, m.pan),
    gst_number: filled(m.gstRequired).regex(GSTIN, m.gst),
    address_line: filled(m.addressRequired).min(5, m.address),
    address_city: filled(m.cityRequired).min(2, m.city),
    address_state: filled(m.stateRequired).min(2, m.state),
    address_pin: filled(m.pinRequired).regex(PIN_CODE, m.pin),
    company_logo: file(LOGO_RULES, m.logoRequired),
    registration_certificate: file(DOCUMENT),
    gst_certificate: file(DOCUMENT),
  })
  return {
    schema: base.refine(gstMatchesPan, {
      path: ["gst_number"],
      message: m.gstPan,
      // only once both look right on their own
      when: ({ issues }) =>
        !issues.some((issue) =>
          ["pan_number", "gst_number"].includes(String(issue.path?.[0]))
        ),
    }),
    isComplete: (step: StepId, values: z.input<typeof base>) => {
      const mask: Partial<Record<keyof typeof base.shape, true>> = {}
      for (const key of STEPS[step]) mask[key] = true
      return (
        base.pick(mask).safeParse(values).success &&
        (step !== "kyc" || gstMatchesPan(values))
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
