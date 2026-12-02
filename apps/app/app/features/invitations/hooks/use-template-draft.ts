import { useState } from "react"
import { useWatch, type UseFormReturn } from "react-hook-form"

import { useAutosave } from "@/hooks/use-draft"
import { clearDraft, loadDraft, saveDraft } from "@/lib/draft"

import {
  templateDraftSchema,
  type TemplateDraft,
} from "../schemas/draft.schema"
import type { TemplateValues } from "../schemas/template-form.schema"
import type { Template } from "../schemas/template.schema"

const keyOf = (id: string) => `invitation-template:${id}`

function storedDraft(template: Template) {
  const key = keyOf(template.id)
  const parsed = templateDraftSchema.safeParse(loadDraft(key))
  if (parsed.success && parsed.data.base === (template.updated_at ?? null))
    return parsed.data
  // a draft of an older version can never be offered again
  clearDraft(key)
  return null
}

/** Unsaved edits offered back on the next visit; `initial` and `mount` rebuild the editors on restore. */
export function useTemplateDraft(
  template: Template,
  form: UseFormReturn<TemplateValues>,
  saved: TemplateValues
) {
  const key = keyOf(template.id)
  const owned = !template.is_system
  const [pending, setPending] = useState<TemplateDraft | null>(() =>
    owned ? storedDraft(template) : null
  )
  const [initial, setInitial] = useState(saved)
  const [mount, setMount] = useState(0)
  const values = useWatch({ control: form.control })
  const dirty = form.formState.isDirty

  useAutosave(values, () => {
    if (!owned || pending) return
    if (dirty) saveDraft(key, { ...values, base: template.updated_at ?? null })
    else clearDraft(key)
  })

  return {
    pending,
    initial,
    mount,
    restore: () => {
      if (!pending) return
      for (const name of ["name", "subject", "body"] as const)
        if (pending[name] !== saved[name])
          form.setValue(name, pending[name], { shouldDirty: true })
      setInitial(pending)
      setMount((n) => n + 1)
      setPending(null)
    },
    discard: () => {
      clearDraft(key)
      setPending(null)
    },
    clear: () => {
      clearDraft(key)
    },
  }
}
