import { z } from "zod"

// drafts outlive releases, so a field that no longer fits falls back instead of breaking the page
export const sendDraftSchema = z.object({
  templateId: z.string().nullable().catch(null),
  recipients: z
    .array(z.object({ email: z.string(), name: z.string() }))
    .catch([]),
  role: z.string().catch(""),
  savedAt: z.number().catch(0),
})

export const templateDraftSchema = z.object({
  name: z.string(),
  subject: z.string(),
  body: z.string(),
  base: z.string().nullable(),
})

export type TemplateDraft = z.infer<typeof templateDraftSchema>
