import { useTranslation } from "@workspace/i18n/react"
import { FieldGroup } from "@workspace/ui/components/field"
import {
  FileBadge,
  FileCheck,
  FileSignature,
  FileText,
  type LucideIcon,
} from "lucide-react"
import { useId } from "react"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"

import { FileDropzone } from "@/components/file-dropzone"

import { draftFiles } from "../../hooks/use-onboarding-draft"
import {
  DOCUMENT,
  DOCUMENTS,
  PROOF_TYPES,
  REQUIRED_DOCUMENTS,
  shownDocuments,
  type DocumentField,
  type Values,
} from "../../schemas/onboarding-form.schema"
import { ChoiceField } from "./choice-field"

const ICONS: Record<DocumentField, LucideIcon> = {
  resignation_letter: FileSignature,
  experience_letter: FileBadge,
  notice_period_proof: FileCheck,
  present_offer: FileText,
}

export function DocumentsStep({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("candidateOnboarding")
  const headingId = useId()
  const { errors } = form.formState
  const proofType = useWatch({
    control: form.control,
    name: "notice_period_proof_type",
  })
  const files = useWatch({ control: form.control, name: DOCUMENTS })
  const shown = shownDocuments(proofType)
  const added = shown.filter(
    (name) => files[DOCUMENTS.indexOf(name)] instanceof File
  ).length

  const dropOfferLetter = () => {
    if (!form.getValues("present_offer")) return
    form.setValue("present_offer", undefined)
    form.clearErrors("present_offer")
    void draftFiles.save("present_offer", null)
  }

  return (
    <FieldGroup>
      <section
        aria-labelledby={headingId}
        className="overflow-hidden rounded-xl border"
      >
        <div className="flex items-center justify-between gap-4 border-b bg-muted/30 px-4 py-3">
          <h3 id={headingId} className="text-sm font-medium">
            {t("work.documents")}
          </h3>
          <p className="shrink-0 text-xs font-medium tabular-nums">
            {t("work.count", { added, total: shown.length })}
          </p>
        </div>
        <div className="divide-y">
          {shown.map((name) => (
            <Controller
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FileDropzone
                  label={
                    REQUIRED_DOCUMENTS.includes(name)
                      ? t(`work.docs.${name}`)
                      : t("work.optional", { label: t(`work.docs.${name}`) })
                  }
                  rules={DOCUMENT}
                  layout="row"
                  icon={ICONS[name]}
                  value={field.value ?? null}
                  inputRef={field.ref}
                  error={errors[name]?.message}
                  onSelect={(file) => {
                    field.onChange(file ?? undefined)
                    void draftFiles.save(name, file)
                  }}
                />
              )}
            />
          ))}
        </div>
      </section>

      <ChoiceField
        form={form}
        name="notice_period_proof_type"
        label={t("work.optional", { label: t("work.proofType") })}
        none={t("work.noProofType")}
        items={PROOF_TYPES.map((p) => ({
          value: p,
          label: t(`work.proofTypes.${p}`),
        }))}
        onChange={(type) => {
          if (!type) dropOfferLetter()
        }}
      />
    </FieldGroup>
  )
}
