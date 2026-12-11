import { useTranslation } from "@workspace/i18n/react"
import { FieldGroup } from "@workspace/ui/components/field"
import {
  FileBadge,
  FileSignature,
  FileText,
  type LucideIcon,
} from "lucide-react"
import { useId } from "react"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"

import { FileDropzone } from "@/components/file-dropzone"

import type {
  CheckState,
  DocumentChecks,
} from "../../hooks/use-document-checks"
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
import { CheckBadge, CheckStatus } from "./document-check"

const ICONS: Record<DocumentField, LucideIcon> = {
  resignation_letter: FileSignature,
  experience_letter: FileBadge,
  present_offer: FileText,
}

const LETTERS = DOCUMENTS.filter((name) => name !== "present_offer")

export function DocumentsStep({
  form,
  checks,
}: {
  form: UseFormReturn<Values>
  checks: DocumentChecks
}) {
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
    form.clearErrors("present_offer")
    if (!form.getValues("present_offer")) return
    form.setValue("present_offer", undefined)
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
          <p className="flex shrink-0 gap-3 text-xs font-medium tabular-nums">
            {t("work.count", { added, total: LETTERS.length })}
            {checks.blocking.length > 0 && (
              <span className="text-danger">
                {t("checks.attention", { count: checks.blocking.length })}
              </span>
            )}
          </p>
        </div>
        <div className="divide-y">
          {LETTERS.map((name) => (
            <DocumentRow
              key={name}
              form={form}
              name={name}
              label={labelOf(name, t(`work.docs.${name}`))}
              check={checks.byField[name]}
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
            label={t(`work.proofTypes.${proofType}`)}
            check={checks.byField.present_offer}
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
  check,
}: {
  form: UseFormReturn<Values>
  name: DocumentField
  label: string
  check: CheckState | undefined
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
          badge={check && <CheckBadge check={check} />}
          onSelect={(file) => {
            field.onChange(file ?? undefined)
            if (file) form.clearErrors(name)
            void draftFiles.save(name, file)
          }}
        >
          {(actions) => <CheckStatus check={check} {...actions} />}
        </FileDropzone>
      )}
    />
  )
}
