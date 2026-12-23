import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { CircleAlert, FileText, PencilLine } from "lucide-react"
import { useId, type ReactNode } from "react"
import { useWatch, type UseFormReturn } from "react-hook-form"

import { FileImage } from "@/components/file-image"
import { SubmitProgress } from "@/components/submit-progress"
import {
  BUSINESS_PROOF,
  formatUdyam,
  KYC_DOCUMENT_TYPES,
} from "@/lib/company-ids"
import { formatBytes } from "@/lib/file-rules"
import { industriesQuery } from "@/lib/industries"
import { joinAddress } from "@/lib/address"
import { ErrorText } from "@/components/error-text"

import { type StepId, type Values } from "../../schemas/onboarding-form.schema"

interface Row {
  label: string
  value: ReactNode
  mono?: boolean
  wide?: boolean
}

export function OverviewStep({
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
  const locale = useLocale()
  const industries = useQuery(industriesQuery())
  const values = useWatch({ control: form.control })
  const industry =
    industries.data?.find((item) => item.value === values.company_industry)
      ?.label ?? values.company_industry
  const logo = values.company_logo
  const choice = KYC_DOCUMENT_TYPES.find(
    (id) => id === values.kyc_document_type
  )

  const fileValue = (file: unknown) =>
    file instanceof File ? (
      <span className="flex min-w-0 items-center gap-2">
        <FileText className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 wrap-break-word">{file.name}</span>
        <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">
          {formatBytes(file.size, locale)}
        </span>
      </span>
    ) : undefined

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-pretty text-muted-foreground">
        {t("overview.lead")}
      </p>

      <Section
        title={t("steps.company")}
        editLabel={t("review.editLabel", { section: t("steps.company") })}
        onEdit={() => {
          onEdit("company")
        }}
        lead={
          logo instanceof File && (
            <div className="flex items-center gap-3">
              <FileImage
                file={logo}
                alt={t("fields.logo")}
                className="size-12 shrink-0 rounded-lg border object-cover"
              />
              <span className="min-w-0 text-sm wrap-break-word text-muted-foreground">
                {logo.name}
              </span>
            </div>
          )
        }
        rows={[
          { label: t("fields.companyName"), value: values.company_name },
          { label: t("fields.industry"), value: industry },
          { label: t("fields.website"), value: values.company_website },
          { label: t("fields.linkedin"), value: values.linkedin_url },
          { label: t("fields.officialEmail"), value: values.official_email },
          {
            label: t("fields.description"),
            value: values.company_description,
            wide: true,
          },
        ]}
      />

      <Section
        title={t("steps.kyc")}
        editLabel={t("review.editLabel", { section: t("steps.kyc") })}
        onEdit={() => {
          onEdit("kyc")
        }}
        rows={[
          ...(choice
            ? [
                {
                  label: t("kyc.document"),
                  value: t(`kyc.options.${choice}`),
                },
                choice === "udyam"
                  ? {
                      label: t("kyc.options.udyam"),
                      value: formatUdyam(values.udyam_number ?? ""),
                      mono: true,
                    }
                  : {
                      label: t("kyc.proof"),
                      value: fileValue(values[BUSINESS_PROOF[choice]]),
                    },
              ]
            : []),
          {
            label: t("fields.address"),
            value: joinAddress(values),
            wide: true,
          },
        ]}
      />

      {pending && (
        <SubmitProgress
          progress={progress}
          label={(percent) => t("submitting", { percent })}
        />
      )}
      {failed && (
        <ErrorAlert>
          <CircleAlert />
          <AlertDescription>
            <ErrorText>{failed}</ErrorText>
          </AlertDescription>
        </ErrorAlert>
      )}
    </div>
  )
}

function Section({
  title,
  editLabel,
  onEdit,
  lead,
  rows,
}: {
  title: string
  editLabel: string
  onEdit: () => void
  lead?: ReactNode
  rows: Row[]
}) {
  const { t } = useTranslation("onboarding")
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id={headingId} className="text-base font-semibold">
          {title}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          aria-label={editLabel}
          onClick={onEdit}
        >
          <PencilLine />
          {t("review.edit")}
        </Button>
      </div>
      {lead}
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {rows.map(({ label, value, mono, wide }) => (
          <div key={label} className={cn("min-w-0", wide && "sm:col-span-2")}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                "font-medium wrap-break-word",
                mono
                  ? "font-mono tracking-wider"
                  : "text-pretty whitespace-pre-line"
              )}
            >
              {(typeof value === "string" ? value.trim() || null : value) ??
                t("overview.missing")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
