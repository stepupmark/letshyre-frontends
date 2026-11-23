import { useWatch, type UseFormReturn } from "react-hook-form"

import { clearDraft, loadDraft, saveDraft } from "@/lib/draft"
import { fileStore } from "@/lib/file-store"
import { useAutosave, useRestoredFiles } from "@/hooks/use-draft"

import { EMPTY_RESUME, type ResumeState } from "../lib/resume-state"
import {
  FILE_FIELDS,
  type TextField,
  type Values,
} from "../schemas/onboarding-form.schema"

const DRAFT = "candidate-onboarding"
// the legacy wizard's zustand draft, picked up once; drop after 2027-04
const LEGACY_DRAFT = "employee-profile-draft"

export const draftFiles = fileStore("candidate-onboarding-files")

const EMPTY: Pick<Values, TextField> = {
  gender: "",
  dob: "",
  aadhar_number: "",
  address_line: "",
  address_city: "",
  address_state: "",
  address_pin: "",
  present_or_last_working_company: "",
  last_day_of_working: "",
  current_ctc: "",
  expected_ctc: "",
  desired_ctc: "",
  preferred_industry: "",
  preferred_locations: [],
  notice_period_proof_type: "",
}
// Aadhaar is asked again after a reload rather than kept on the device
const KEPT = (Object.keys(EMPTY) as TextField[]).filter(
  (key) => key !== "aadhar_number"
)

// drafts from before the address was split
type Saved = Partial<Values> & { location?: string; address?: string }

interface Draft {
  values: Saved
  resume: Partial<ResumeState>
}

function legacyDraft(): Saved {
  try {
    const raw = localStorage.getItem(LEGACY_DRAFT)
    return raw
      ? ((JSON.parse(raw) as { state?: { formData?: Saved } }).state
          ?.formData ?? {})
      : {}
  } catch {
    return {}
  }
}

export function startingDraft() {
  const draft = loadDraft<Draft>(DRAFT)
  const { location, address, ...saved } = draft?.values ?? legacyDraft()
  const values = {
    ...EMPTY,
    address_line: address ?? "",
    address_city: location ?? "",
    ...Object.fromEntries(
      KEPT.filter((key) => key in saved).map((key) => [key, saved[key]])
    ),
  }
  return {
    values: values as Partial<Values>,
    resume: { ...EMPTY_RESUME, ...draft?.resume, file: null },
  }
}

export function discardDraft() {
  clearDraft(DRAFT)
  void draftFiles.clear()
  try {
    localStorage.removeItem(LEGACY_DRAFT)
  } catch {
    /* empty */
  }
}

export function useDraftAutosave(
  form: UseFormReturn<Values>,
  resume: ResumeState
) {
  const text = useWatch({ control: form.control, name: KEPT })
  const kept = { ...resume, file: null }
  return useAutosave([text, kept], () => {
    const values = form.getValues()
    saveDraft(DRAFT, {
      values: Object.fromEntries(KEPT.map((key) => [key, values[key]])),
      resume: kept,
    })
  })
}

const STORED = [...FILE_FIELDS, "resume"] as const

export const useStoredFiles = (
  form: UseFormReturn<Values>,
  onResume: (file: File) => void
) =>
  useRestoredFiles(draftFiles, STORED, ({ resume, ...rest }) => {
    for (const [name, file] of Object.entries(rest))
      form.setValue(name as (typeof FILE_FIELDS)[number], file)
    if (resume) onResume(resume)
  })
