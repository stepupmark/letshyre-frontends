import { z } from "zod"

import { addressShape } from "@/lib/address"
import {
  addMonths,
  parseIsoDate,
  startOfToday,
  toIsoDate,
  yearsBetween,
} from "@/lib/date"
import { checkFile, type FileRules } from "@/lib/file-rules"

const D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]
const P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

/** 12 digits, not starting with 0 or 1, with a valid Verhoeff check digit. */
export function isAadhaar(value: string) {
  const digits = value.replace(/\D/g, "")
  if (!/^[2-9]\d{11}$/.test(digits)) return false
  let c = 0
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[digits.length - 1 - i])
    c = D[c]?.[P[i % 8]?.[d] ?? 0] ?? 0
  }
  return c === 0
}

/** 18 or older on `today`. */
export function isAdult(dob: string, today = startOfToday()) {
  const born = parseIsoDate(dob)
  return born !== null && yearsBetween(born, today) >= 18
}

/** Serving notice or already left, within a sensible window. */
export const lastDayRange = (today = startOfToday()) => ({
  min: addMonths(today, -60),
  max: addMonths(today, 6),
})

const inRange = (value: string, min: Date, max: Date) => {
  const date = parseIsoDate(value)
  return date !== null && date >= min && date <= max
}

const oneOf = (list: readonly string[], value: string) => list.includes(value)

export const GENDERS = ["Male", "Female", "Other"] as const
export const PROOF_TYPES = ["Relieving Letter", "Offer Letter"] as const

export const PHOTO: FileRules = {
  accept: [".jpg", ".jpeg", ".png", ".webp"],
  maxBytes: 5 * 1024 * 1024,
}
const DOCUMENT: FileRules = {
  accept: [".pdf", ".doc", ".docx"],
  maxBytes: 5 * 1024 * 1024,
}

export const STEPS = {
  you: [
    "gender",
    "dob",
    "aadhar_number",
    "address_line",
    "address_city",
    "address_state",
    "address_pin",
  ],
  photo: ["profile_photo"],
  work: [
    "present_or_last_working_company",
    "last_day_of_working",
    "current_ctc",
    "expected_ctc",
    "desired_ctc",
    "preferred_industry",
    "preferred_locations",
  ],
  documents: [
    "resignation_letter",
    "experience_letter",
    "present_offer",
    "notice_period_proof_type",
  ],
} as const

export type StepId = keyof typeof STEPS | "resume" | "review"

export const DOCUMENTS = [
  "resignation_letter",
  "experience_letter",
  "present_offer",
] as const
export type DocumentField = (typeof DOCUMENTS)[number]
export const DOCUMENT_RULES: Record<DocumentField, FileRules> = {
  resignation_letter: DOCUMENT,
  experience_letter: DOCUMENT,
  present_offer: DOCUMENT,
}
// every letter is optional for now; list one here to require it again
export const REQUIRED_DOCUMENTS: readonly DocumentField[] = []
/** The relieving or offer letter is asked for only once a proof type is chosen. */
export const shownDocuments = (proofType: string): readonly DocumentField[] =>
  proofType ? DOCUMENTS : DOCUMENTS.filter((name) => name !== "present_offer")
export const FILE_FIELDS = ["profile_photo", ...DOCUMENTS] as const

export const MESSAGES = [
  "gender",
  "dob",
  "dateInvalid",
  "dobFuture",
  "dobOld",
  "adult",
  "aadhaarRequired",
  "aadhaar",
  "addressRequired",
  "address",
  "cityRequired",
  "city",
  "stateRequired",
  "state",
  "pinRequired",
  "pin",
  "photo",
  "company",
  "lastDayRange",
  "ctcRequired",
  "ctc",
  "expectedLow",
  "desiredLow",
  "industry",
  "locations",
  "file",
  "fileInvalid",
] as const
export type Messages = Record<(typeof MESSAGES)[number], string>

const ctc = (required: string, invalid: string) =>
  z
    .string()
    .trim()
    // not aborting, so an empty field doesn't skip the pay comparison
    .min(1, required)
    .regex(/^\d{1,3}(\.\d{1,2})?$/, invalid)

/** 12 → 16 is 0.33; 0 when there's no current pay to compare with. */
export const payRaise = (v: { current_ctc: string; expected_ctc: string }) =>
  Number(v.current_ctc) > 0
    ? Number(v.expected_ctc) / Number(v.current_ctc) - 1
    : 0

const payOk = (v: { current_ctc: string; expected_ctc: string }) =>
  Number(v.expected_ctc) >= Number(v.current_ctc)

type Pay = "current_ctc" | "expected_ctc" | "desired_ctc"
/** Each pay is compared with the one before it, so changing it re-checks the next. */
export const PAY_CHECKS: Record<Pay, Pay[]> = {
  current_ctc: ["expected_ctc"],
  expected_ctc: ["desired_ctc"],
  desired_ctc: [],
}

export const desiredOk = (v: { expected_ctc: string; desired_ctc: string }) =>
  Number(v.desired_ctc) > Number(v.expected_ctc)

/** Once a proof type is chosen, that letter has to be uploaded. */
export const letterOk = (v: {
  notice_period_proof_type: string
  present_offer?: File | null
}) => !v.notice_period_proof_type || v.present_offer instanceof File

const untouched =
  (fields: string[]) =>
  ({ issues }: { issues: { path?: PropertyKey[] }[] }) =>
    !issues.some((issue) => fields.includes(String(issue.path?.[0])))

export const makeSchema = (m: Messages) => {
  const file = (rules: FileRules, message: string) =>
    z
      // abort: false so a missing file doesn't skip the pay check
      .custom<File>((value) => value instanceof File, { message, abort: false })
      .refine(
        (value) => !(value instanceof File) || checkFile(value, rules) === null,
        m.fileInvalid
      )

  const document = (name: DocumentField) =>
    REQUIRED_DOCUMENTS.includes(name)
      ? file(DOCUMENT_RULES[name], m.file)
      : file(DOCUMENT_RULES[name], m.file).nullish()

  const base = z.object({
    gender: z.string().refine((v) => oneOf(GENDERS, v), m.gender),
    dob: z
      .string()
      .min(1, { message: m.dob, abort: true })
      .refine((v) => parseIsoDate(v) !== null, {
        message: m.dateInvalid,
        abort: true,
      })
      .refine((v) => v <= toIsoDate(startOfToday()), {
        message: m.dobFuture,
        abort: true,
      })
      .refine((v) => isAdult(v), { message: m.adult, abort: true })
      .refine(
        (v) => inRange(v, addMonths(startOfToday(), -1200), startOfToday()),
        m.dobOld
      ),
    aadhar_number: z
      .string()
      .trim()
      .min(1, { message: m.aadhaarRequired, abort: true })
      .refine(isAadhaar, m.aadhaar),
    ...addressShape(m),
    profile_photo: file(PHOTO, m.photo),
    present_or_last_working_company: z
      .string()
      .trim()
      .refine((v) => v === "" || v.length >= 2, m.company),
    last_day_of_working: z
      .string()
      .refine((v) => v === "" || parseIsoDate(v) !== null, {
        message: m.dateInvalid,
        abort: true,
      })
      .refine((v) => {
        const { min, max } = lastDayRange()
        return v === "" || inRange(v, min, max)
      }, m.lastDayRange),
    current_ctc: ctc(m.ctcRequired, m.ctc),
    expected_ctc: ctc(m.ctcRequired, m.ctc),
    desired_ctc: ctc(m.ctcRequired, m.ctc),
    preferred_industry: z.string().min(1, m.industry),
    preferred_locations: z.array(z.string()).min(1, m.locations),
    resignation_letter: document("resignation_letter"),
    experience_letter: document("experience_letter"),
    notice_period_proof_type: z.enum(["", ...PROOF_TYPES]),
    present_offer: document("present_offer"),
  })
  return {
    schema: base
      .refine(payOk, {
        path: ["expected_ctc"],
        message: m.expectedLow,
        when: untouched(["current_ctc", "expected_ctc"]),
      })
      .refine(desiredOk, {
        path: ["desired_ctc"],
        message: m.desiredLow,
        when: untouched(["expected_ctc", "desired_ctc"]),
      })
      .refine(letterOk, {
        path: ["present_offer"],
        message: m.file,
        when: untouched(["notice_period_proof_type", "present_offer"]),
      }),
    isDone: (id: keyof typeof STEPS, values: z.input<typeof base>) => {
      const mask: Partial<Record<keyof typeof base.shape, true>> = {}
      for (const key of STEPS[id]) mask[key] = true
      return (
        base.pick(mask).safeParse(values).success &&
        (id !== "work" || (payOk(values) && desiredOk(values))) &&
        (id !== "documents" || letterOk(values))
      )
    },
  }
}

export type Values = z.infer<ReturnType<typeof makeSchema>["schema"]>
export type TextField = Exclude<keyof Values, (typeof FILE_FIELDS)[number]>
