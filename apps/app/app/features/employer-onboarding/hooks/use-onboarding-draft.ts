import { useWatch, type UseFormReturn } from "react-hook-form"

import { clearDraft, LEGACY_DRAFTS, loadDraft, saveDraft } from "@/lib/draft"
import { fileStore } from "@/lib/file-store"
import { deviceStore } from "@/lib/storage"
import { useAutosave, useRestoredFiles } from "@/hooks/use-draft"
import { KYC_DOCUMENT_TYPES } from "@/lib/company-ids"

import {
  FILE_FIELDS,
  TEXT_FIELDS,
  type Draft,
  type Values,
} from "../schemas/onboarding-form.schema"

const DRAFT = "employer-onboarding"
const LEGACY_DRAFT = LEGACY_DRAFTS.employerOnboarding

export const draftFiles = fileStore("employer-onboarding-files")

const EMPTY: Draft = {
  company_name: "",
  company_website: "",
  official_email: "",
  company_industry: "",
  linkedin_url: "",
  company_description: "",
  kyc_document_type: "",
  udyam_number: "",
  address_line: "",
  address_city: "",
  address_state: "",
  address_pin: "",
}

// drafts from before the address was split keep it all on the first line
type Saved = Partial<Draft> & { company_address?: string }

export function startingDraft(email: string): Draft {
  const legacy = deviceStore(LEGACY_DRAFT).readJson() as Saved | null
  const { company_address, ...saved }: Saved =
    loadDraft<Saved>(DRAFT) ?? legacy ?? {}
  const draft = {
    ...EMPTY,
    official_email: email,
    address_line: company_address ?? "",
    ...pickText(saved),
  }
  const option = KYC_DOCUMENT_TYPES.find((id) => id === draft.kyc_document_type)
  return { ...draft, kyc_document_type: option ?? "" }
}

// only text goes to localStorage; a File would come back as {}
const pickText = (values: Partial<Record<string, unknown>>) =>
  Object.fromEntries(
    TEXT_FIELDS.flatMap((key) =>
      typeof values[key] === "string" ? [[key, values[key]]] : []
    )
  ) as Partial<Draft>

export function discardDraft() {
  clearDraft(DRAFT)
  void draftFiles.clear()
  deviceStore(LEGACY_DRAFT).remove()
}

/** Saves the text fields a moment after typing stops. Returns a save count. */
export function useDraftAutosave(form: UseFormReturn<Values>) {
  const text = useWatch({ control: form.control, name: TEXT_FIELDS })
  return useAutosave(text, () => {
    saveDraft(DRAFT, pickText(form.getValues()))
  })
}

/** Puts back documents picked before a refresh. True once that's done. */
export const useStoredFiles = (form: UseFormReturn<Values>) =>
  useRestoredFiles(draftFiles, FILE_FIELDS, (files) => {
    for (const [name, file] of Object.entries(files))
      form.setValue(name as keyof Values, file)
  })
