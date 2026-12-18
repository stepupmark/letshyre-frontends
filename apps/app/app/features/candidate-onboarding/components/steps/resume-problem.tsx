import { listFormat } from "@workspace/i18n"
import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useTranslation } from "@workspace/i18n/react"
import { AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { CircleAlert } from "lucide-react"

import type { ResumeProblemReason } from "../../lib/resume-status"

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
  const fields = listFormat(i18n.language, { type: "conjunction" })
  return (
    <ErrorAlert>
      <CircleAlert />
      <AlertTitle>{message ?? t("resume.failedTitle")}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <p className="text-pretty">
          {reason === "incomplete"
            ? t("resume.missing", {
                fields: fields.format(missing),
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
