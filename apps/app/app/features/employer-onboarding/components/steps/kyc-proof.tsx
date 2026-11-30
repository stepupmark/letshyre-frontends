import { useTranslation } from "@workspace/i18n/react"
import { FileBadge, FileText } from "lucide-react"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"

import { FileDropzone } from "@/components/file-dropzone"
import { TextField } from "@/components/text-field"
import { useFieldValid } from "@/hooks/use-field-valid"
import { formatUdyam } from "@/lib/company-ids"
import { checkOnBlur } from "@/lib/forms"

import { draftFiles } from "../../hooks/use-onboarding-draft"
import {
  PROOF,
  PROOF_RULES,
  type Values,
} from "../../schemas/onboarding-form.schema"

/** The upload or number for the document chosen above it. */
export function KycProof({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("onboarding")
  const isValid = useFieldValid(form)
  const choice = useWatch({ control: form.control, name: "kyc_document_type" })

  if (!choice) return null

  if (choice === "udyam") {
    const field = checkOnBlur(form, "udyam_number")
    return (
      <TextField
        label={t("kyc.options.udyam")}
        hint={t("kyc.udyamHint")}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        maxLength={22}
        className="font-mono tracking-wider uppercase"
        valid={isValid("udyam_number")}
        error={form.formState.errors.udyam_number?.message}
        {...field}
        onChange={(event) => {
          form.setValue("udyam_number", event.target.value.toUpperCase(), {
            shouldValidate: Boolean(form.formState.errors.udyam_number),
          })
        }}
        onBlur={(event) => {
          form.setValue("udyam_number", formatUdyam(event.target.value))
          void field.onBlur(event)
        }}
      />
    )
  }

  const name = PROOF[choice]
  return (
    <Controller
      // each document keeps its own picker, so switching never shows the other's file
      key={name}
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="overflow-hidden rounded-xl border">
          <FileDropzone
            label={t(`kyc.options.${choice}`)}
            rules={PROOF_RULES}
            layout="row"
            icon={choice === "gst" ? FileText : FileBadge}
            value={field.value}
            inputRef={field.ref}
            error={fieldState.error?.message}
            onSelect={(file) => {
              field.onChange(file ?? undefined)
              void draftFiles.save(name, file)
              if (file) form.clearErrors(name)
            }}
          />
        </div>
      )}
    />
  )
}
