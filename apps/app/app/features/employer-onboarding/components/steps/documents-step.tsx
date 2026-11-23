import { useTranslation } from "@workspace/i18n/react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import {
  CircleAlert,
  FileBadge,
  FileText,
  ImageIcon,
  type LucideIcon,
} from "lucide-react"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"

import { FileDropzone } from "@/components/file-dropzone"
import { SubmitProgress } from "@/components/submit-progress"

import {
  DOCUMENTS,
  type FileField,
  type StepId,
  type Values,
} from "../../schemas/onboarding-form.schema"
import { draftFiles } from "../../hooks/use-onboarding-draft"
import { LogoNote } from "./logo-note"
import { ReviewSummary } from "./review-summary"

const ICONS: Record<FileField, LucideIcon> = {
  company_logo: ImageIcon,
  registration_certificate: FileBadge,
  gst_certificate: FileText,
}

export function DocumentsStep({
  form,
  pending,
  progress,
  failed,
  onEdit,
}: {
  form: UseFormReturn<Values>
  pending: boolean
  progress: number
  failed: string | null
  onEdit: (step: StepId) => void
}) {
  const { t } = useTranslation("onboarding")
  const { errors } = form.formState
  const files = useWatch({
    control: form.control,
    name: DOCUMENTS.map((doc) => doc.name),
  })
  const added = files.filter((file) => file instanceof File).length

  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-hidden rounded-xl border">
        <div className="border-b bg-muted/30 px-4 py-3">
          <p className="text-xs font-medium tabular-nums">
            {t("documents.count", { count: added, total: DOCUMENTS.length })}
          </p>
        </div>
        <div className="divide-y">
          {DOCUMENTS.map(({ name, rules }) => (
            <Controller
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FileDropzone
                  label={t(`documents.${name}.label`)}
                  rules={rules}
                  layout="row"
                  icon={ICONS[name]}
                  value={field.value}
                  inputRef={field.ref}
                  error={errors[name]?.message}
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
        <LogoNote file={files[0]} />
      </div>

      <ReviewSummary form={form} onEdit={onEdit} />

      {pending && (
        <SubmitProgress
          progress={progress}
          label={(percent) => t("submitting", { percent })}
        />
      )}
      {failed && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{failed}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
