import { listFormat } from "@workspace/i18n"
import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useTranslation } from "@workspace/i18n/react"
import { AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { CircleAlert } from "lucide-react"

import { useServerMessage } from "@/lib/api-error"
import { ErrorText } from "@/components/error-text"

import type { ResumeProblemReason } from "../../lib/resume-status"

const FIELD_LABELS = {
  "phone number": "resume.fields.phone",
  phone: "resume.fields.phone",
  "mobile number": "resume.fields.phone",
  email: "resume.fields.email",
  "email address": "resume.fields.email",
  name: "resume.fields.name",
  "full name": "resume.fields.name",
  skills: "resume.skills",
  experience: "resume.experience",
  education: "resume.education",
} as const

export function ResumeProblem({
  reason,
  message,
  missing,
  onRetry,
}: {
  reason: ResumeProblemReason
  message: string | null
  missing: string[]
  onRetry: () => void
}) {
  const { t, i18n } = useTranslation("candidateOnboarding")
  const serverMessage = useServerMessage()
  // the body already explains these in the reader's language
  const explained = reason !== "error" && i18n.language !== "en"
  const fields = listFormat(i18n.language, { type: "conjunction" })
  const labels = missing.flatMap((field) => {
    if (i18n.language === "en") return [field]
    const key = field.toLowerCase().replaceAll("_", " ")
    return Object.hasOwn(FIELD_LABELS, key)
      ? [t(FIELD_LABELS[key as keyof typeof FIELD_LABELS])]
      : []
  })
  return (
    <ErrorAlert>
      <CircleAlert />
      <AlertTitle>
        <ErrorText>
          {serverMessage(explained ? null : message, t("resume.failedTitle"))}
        </ErrorText>
      </AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <p className="text-pretty">
          {reason === "incomplete" && labels.length === missing.length
            ? t("resume.missing", {
                fields: fields.format(labels),
                count: missing.length,
              })
            : reason === "not-resume"
              ? t("resume.notResume")
              : t("resume.errorBody")}
        </p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t("resume.tryAnother")}
        </Button>
      </AlertDescription>
    </ErrorAlert>
  )
}
