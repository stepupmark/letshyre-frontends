import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useTranslation } from "@workspace/i18n/react"
import { AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { Check, CircleAlert, FileText, LoaderCircle } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState } from "react"

import { FileDropzone } from "@/components/file-dropzone"
import type { FileRules } from "@/lib/file-rules"

import {
  resumeStatusQuery,
  reviewQuery,
} from "../../queries/candidate-onboarding.queries"
import { useUploadResume } from "../../mutations/use-onboarding-submit"
import { type Review } from "../../schemas/candidate-onboarding.schema"
import { EMPTY_RESUME, type ResumeState } from "../../lib/resume-state"
import { Found } from "./resume-found"
import { ResumeProblem } from "./resume-problem"

const RESUME: FileRules = {
  accept: [".pdf", ".doc", ".docx"],
  maxBytes: 5 * 1024 * 1024,
}
const MAX_WAIT = 60_000

export function ResumeStep({
  value,
  error,
  onChange,
}: {
  value: ResumeState
  error?: string
  onChange: (next: ResumeState) => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const [progress, setProgress] = useState(0)
  const controller = useRef<AbortController | null>(null)

  const upload = useUploadResume({
    onProgress: setProgress,
    onUploaded: (jobId, file) => {
      onChange({ ...EMPTY_RESUME, file, fileName: file.name, jobId })
    },
  })

  const reset = () => {
    controller.current?.abort()
    upload.reset()
    setProgress(0)
    onChange(EMPTY_RESUME)
  }

  if (value.review)
    return (
      <Found
        value={value}
        error={error}
        onChange={onChange}
        onReplace={reset}
      />
    )

  if (value.jobId)
    return (
      <Reading
        jobId={value.jobId}
        fileName={value.fileName}
        onDone={(result) => {
          onChange({
            ...value,
            ...result,
            role: result.roles[0] ?? "",
            custom: result.roles.length === 0,
          })
        }}
        onRetry={reset}
      />
    )

  if (upload.isPending)
    return (
      <Stages
        fileName={upload.variables.file.name}
        current={0}
        progress={progress}
        onCancel={reset}
      />
    )

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{t("resume.lead")}</p>
      <FileDropzone
        label={t("resume.label")}
        description={t("resume.hint")}
        rules={RESUME}
        value={null}
        error={error}
        onSelect={(file) => {
          if (!file) return
          controller.current = new AbortController()
          upload.mutate({ file, signal: controller.current.signal })
        }}
      />
      {upload.isError && (
        <ErrorAlert>
          <CircleAlert />
          <AlertTitle>{t("resume.uploadFailed")}</AlertTitle>
          <AlertDescription>{t("resume.uploadFailedBody")}</AlertDescription>
        </ErrorAlert>
      )}
    </div>
  )
}

function Reading({
  jobId,
  fileName,
  onDone,
  onRetry,
}: {
  jobId: string
  fileName: string
  onDone: (result: {
    resumeId: string
    roles: string[]
    review: Review
  }) => void
  onRetry: () => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const [startedAt] = useState(Date.now)
  const [tooLong, setTooLong] = useState(false)
  // polling stops once the note says it's slow; Upload again starts over
  const status = useQuery({ ...resumeStatusQuery(jobId), enabled: !tooLong })
  const ready = status.data?.kind === "ready" ? status.data : null
  const review = useQuery({ ...reviewQuery(jobId), enabled: Boolean(ready) })
  const pending = (status.data?.kind ?? "pending") === "pending"
  if (!tooLong && pending && status.dataUpdatedAt - startedAt > MAX_WAIT)
    setTooLong(true)

  const finish = useEffectEvent(onDone)
  useEffect(() => {
    if (ready && review.data)
      finish({
        resumeId: ready.resumeId,
        roles: ready.roles,
        review: review.data,
      })
  }, [ready, review.data])

  if (status.data?.kind === "failed")
    return (
      <ResumeProblem
        reason={status.data.reason}
        message={status.data.message}
        missing={status.data.missing}
        onRetry={onRetry}
      />
    )

  if (status.isError || review.isError)
    return (
      <ResumeProblem
        reason="error"
        message={null}
        missing={[]}
        onRetry={onRetry}
      />
    )

  if (tooLong)
    return (
      <ErrorAlert>
        <CircleAlert />
        <AlertTitle>{t("resume.slowTitle")}</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {t("resume.slowBody")}
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t("resume.tryAnother")}
          </Button>
        </AlertDescription>
      </ErrorAlert>
    )

  return (
    <Stages
      fileName={fileName}
      current={ready ? 2 : 1}
      progress={1}
      onCancel={onRetry}
    />
  )
}

const STAGES = ["upload", "read", "roles"] as const

function Stages({
  fileName,
  current,
  progress,
  onCancel,
}: {
  fileName: string
  current: number
  progress: number
  onCancel: () => void
}) {
  const { t } = useTranslation(["candidateOnboarding", "common"])
  return (
    <div className="flex flex-col gap-4 rounded-lg border p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm font-medium">
          <FileText
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="truncate">{fileName}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t("common:confirm.cancel")}
        </Button>
      </div>
      {/* the stage, not every percent, so a screen reader isn't flooded */}
      <p role="status" className="sr-only">
        {t(`resume.stages.${STAGES[current] ?? "upload"}`)}
      </p>
      <ol className="flex flex-col gap-3">
        {STAGES.map((stage, i) => (
          <li
            key={stage}
            className={cn(
              "flex items-center gap-3 text-sm",
              i > current && "text-muted-foreground"
            )}
          >
            <span
              className="flex size-5 items-center justify-center"
              aria-hidden="true"
            >
              {i < current ? (
                <Check className="size-4 text-success" />
              ) : i === current ? (
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
              ) : (
                <span className="size-1.5 rounded-full bg-border" />
              )}
            </span>
            {t(`resume.stages.${stage}`)}
            {i === 0 && i === current && (
              <span className="ms-auto text-xs text-muted-foreground tabular-nums">
                {Math.round(progress * 100)}%
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">{t("resume.wait")}</p>
    </div>
  )
}
