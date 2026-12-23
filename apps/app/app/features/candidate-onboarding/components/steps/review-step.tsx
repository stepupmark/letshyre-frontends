import { dateTimeFormat } from "@workspace/i18n"
import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useTranslation } from "@workspace/i18n/react"
import { AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { CircleAlert } from "lucide-react"
import type { ReactNode } from "react"
import type { UseFormReturn } from "react-hook-form"

import { joinFacts } from "@/lib/facts"
import { StatusBadge } from "@/components/status-badge"
import { parseIsoDate } from "@/lib/date"
import { joinAddress } from "@/lib/address"
import { ErrorText } from "@/components/error-text"

import type { ResumeState } from "../../lib/resume-state"
import {
  GENDERS,
  shownDocuments,
  type StepId,
  type Values,
} from "../../schemas/onboarding-form.schema"
import { SavingProfile } from "./saving-profile"

export function ReviewStep({
  form,
  resume,
  attention,
  pending,
  progress,
  failed,
  onEdit,
}: {
  form: UseFormReturn<Values>
  resume: ResumeState
  attention: number
  pending: boolean
  progress: number
  failed: string | null
  onEdit: (step: StepId) => void
}) {
  const { t, i18n } = useTranslation("candidateOnboarding")
  const values = form.getValues()
  const born = parseIsoDate(values.dob)
  const aadhaar = values.aadhar_number.replace(/\D/g, "")
  const gender = GENDERS.find((g) => g === values.gender)
  const shown = shownDocuments(values.notice_period_proof_type)
  const docs = shown.filter((name) => values[name] instanceof File).length
  const missing = t("review.missing")

  const rows: { step: StepId; title: string; body: ReactNode }[] = [
    {
      step: "you",
      title: t("steps.you"),
      body:
        joinFacts(i18n.language, [
          gender && t(`you.genders.${gender}`),
          born &&
            dateTimeFormat(i18n.language, {
              dateStyle: "medium",
            }).format(born),
          aadhaar.length === 12 && `•••• •••• ${aadhaar.slice(-4)}`,
          joinAddress(values),
        ]) || missing,
    },
    {
      step: "photo",
      title: t("steps.photo"),
      body:
        values.profile_photo instanceof File ? t("review.photoReady") : missing,
    },
    {
      step: "work",
      title: t("steps.work"),
      body:
        joinFacts(i18n.language, [
          values.present_or_last_working_company,
          values.current_ctc &&
            t("review.pay", {
              now: values.current_ctc,
              next: values.expected_ctc,
              count: Number(values.expected_ctc) || 0,
            }),
          values.desired_ctc &&
            t("review.desired", { value: values.desired_ctc }),
          values.preferred_industry,
          values.preferred_locations.join(", "),
        ]) || missing,
    },
    {
      step: "documents",
      title: t("steps.documents"),
      body: (
        <span className="flex flex-wrap items-center gap-2">
          {t("work.count", { added: docs, total: shown.length })}
          {attention > 0 && (
            <StatusBadge tone="danger">
              {t("checks.attention", { count: attention })}
            </StatusBadge>
          )}
        </span>
      ),
    },
    {
      step: "resume",
      title: t("steps.resume"),
      body: resume.role
        ? t("review.role", {
            role: resume.role,
            count: resume.review?.skills.length ?? 0,
          })
        : missing,
    },
  ]

  if (pending)
    return <SavingProfile values={values} resume={resume} progress={progress} />

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">{t("review.lead")}</p>
      <dl className="divide-y overflow-hidden rounded-xl border">
        {rows.map(({ step, title, body }) => (
          <div
            key={step}
            className="flex items-start justify-between gap-4 px-4 py-3"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-sm font-medium">{title}</dt>
              <dd className="text-sm text-pretty wrap-break-word text-muted-foreground">
                {body}
              </dd>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t("review.edit", { step: title })}
              onClick={() => {
                onEdit(step)
              }}
            >
              {t("review.editShort")}
            </Button>
          </div>
        ))}
      </dl>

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
