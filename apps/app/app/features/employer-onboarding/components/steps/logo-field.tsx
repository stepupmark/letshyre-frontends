import { useTranslation } from "@workspace/i18n/react"
import { ImageIcon } from "lucide-react"
import { Controller, type UseFormReturn } from "react-hook-form"

import { FileDropzone } from "@/components/file-dropzone"

import { draftFiles } from "../../hooks/use-onboarding-draft"
import { LOGO_RULES, type Values } from "../../schemas/onboarding-form.schema"
import { LogoNote } from "./logo-note"

export function LogoField({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("onboarding")

  return (
    <Controller
      control={form.control}
      name="company_logo"
      render={({ field, fieldState }) => (
        <div className="overflow-hidden rounded-xl border">
          <FileDropzone
            label={t("fields.logo")}
            description={t("fields.logoHint")}
            rules={LOGO_RULES}
            layout="row"
            icon={ImageIcon}
            value={field.value}
            inputRef={field.ref}
            error={fieldState.error?.message}
            onSelect={(file) => {
              field.onChange(file ?? undefined)
              void draftFiles.save(field.name, file)
              if (file) form.clearErrors(field.name)
            }}
          />
          <LogoNote file={field.value} />
        </div>
      )}
    />
  )
}
