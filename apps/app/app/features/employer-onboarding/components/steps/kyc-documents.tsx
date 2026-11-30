import { useTranslation } from "@workspace/i18n/react"
import { FileBadge, FileText, type LucideIcon } from "lucide-react"
import { Controller, type UseFormReturn } from "react-hook-form"

import { FileDropzone } from "@/components/file-dropzone"

import { draftFiles } from "../../hooks/use-onboarding-draft"
import {
  KYC_DOCUMENTS,
  type KycDocument,
  type Values,
} from "../../schemas/onboarding-form.schema"

const ICONS: Record<KycDocument, LucideIcon> = {
  registration_certificate: FileBadge,
  gst_certificate: FileText,
}

export function KycDocuments({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("onboarding")

  return (
    <div className="divide-y overflow-hidden rounded-xl border">
      {KYC_DOCUMENTS.map(({ name, rules }) => (
        <Controller
          key={name}
          control={form.control}
          name={name}
          render={({ field, fieldState }) => (
            <FileDropzone
              label={t(`documents.${name}.label`)}
              rules={rules}
              layout="row"
              icon={ICONS[name]}
              value={field.value}
              inputRef={field.ref}
              error={fieldState.error?.message}
              onSelect={(file) => {
                field.onChange(file ?? undefined)
                void draftFiles.save(name, file)
                if (file) form.clearErrors(name)
              }}
            />
          )}
        />
      ))}
    </div>
  )
}
