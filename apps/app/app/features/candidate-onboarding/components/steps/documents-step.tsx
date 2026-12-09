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
  DOCUMENT_RULES,
  DOCUMENTS,
  PROOF_TYPES,
  REQUIRED_DOCUMENTS,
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

const LETTERS = DOCUMENTS.filter((name) => name !== "present_offer")

export function DocumentsStep({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("candidateOnboarding")
  const headingId = useId()
  const proofType = useWatch({
    control: form.control,
    name: "notice_period_proof_type",
  })
  const files = useWatch({ control: form.control, name: LETTERS })
  const added = files.filter((file) => file instanceof File).length

  const labelOf = (name: DocumentField, text: string) =>
    REQUIRED_DOCUMENTS.includes(name)
      ? text
      : t("work.optional", { label: text })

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
            {t("work.count", { added, total: LETTERS.length })}
          </p>
        </div>
        <div className="divide-y">
          {LETTERS.map((name) => (
            <DocumentRow
              key={name}
              form={form}
              name={name}
              label={labelOf(name, t(`work.docs.${name}`))}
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

      {proofType && (
        <div className="overflow-hidden rounded-xl border">
          <DocumentRow
            form={form}
            name="present_offer"
            label={labelOf("present_offer", t(`work.proofTypes.${proofType}`))}
          />
        </div>
      )}
    </FieldGroup>
  )
}

function DocumentRow({
  form,
  name,
  label,
}: {
  form: UseFormReturn<Values>
  name: DocumentField
  label: string
}) {
  const error = form.formState.errors[name]?.message

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <FileDropzone
          label={label}
          rules={DOCUMENT_RULES[name]}
          layout="row"
          icon={ICONS[name]}
          value={field.value ?? null}
          inputRef={field.ref}
          error={error}
          onSelect={(file) => {
            field.onChange(file ?? undefined)
            void draftFiles.save(name, file)
          }}
        />
      )}
    />
  )
}
