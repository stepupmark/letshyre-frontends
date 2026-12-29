import { ErrorAlert } from "@workspace/blocks/error-alert"
import { dirFor } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import { CircleAlert, Eye, RotateCcw } from "lucide-react"
import { useRef, useState } from "react"
import { useFormState, useWatch } from "react-hook-form"
import { href } from "react-router"
import { toast } from "sonner"

import { DraftSaved } from "@/components/draft-saved"
import { FileDropzone } from "@/components/file-dropzone"
import { useGo } from "@/lib/navigation"
import { useAutosave } from "@/hooks/use-draft"

import type { useJobForm } from "../../hooks/use-job-form"
import type { PostDraft } from "../../hooks/use-post-draft"
import type { JobValues } from "../../lib/job-values"
import type { Industry } from "../../lib/job-mapping"
import { JD_RULES } from "../../lib/employer-jobs"
import { useCreateJob } from "../../mutations/use-job-changes"
import { JobForm } from "../form/job-form"
import { JobView } from "../job-view"

export function ReviewStep({
  form,
  showServerErrors,
  fromJd,
  jd,
  jdChecked,
  onJd,
  industries,
  onSave,
  onPosted,
  onStartOver,
}: {
  form: ReturnType<typeof useJobForm>["form"]
  showServerErrors: (error: unknown) => boolean
  fromJd: Partial<JobValues>
  jd: File | null
  /** false until the stored JD has been looked for */
  jdChecked: boolean
  onJd: (file: File | null) => void
  industries: Industry[]
  onSave: (draft: PostDraft) => void
  onPosted: () => void
  onStartOver: () => void
}) {
  const { t } = useTranslation("jobs")
  const side = dirFor(useLocale()) === "rtl" ? "left" : "right"
  const go = useGo()
  const post = useCreateJob()
  const reattach = useRef<HTMLDivElement>(null)
  const [previewing, setPreviewing] = useState(false)
  const [jdMissing, setJdMissing] = useState(false)
  const values = useWatch({ control: form.control }) as JobValues
  const { errors, isSubmitted } = useFormState({ control: form.control })
  const unresolved = isSubmitted ? Object.keys(errors) : []
  // an autosave still pending when the post lands would bring the posted job back as a draft
  const posted = useRef(false)
  const saves = useAutosave(values, () => {
    if (!posted.current) onSave({ values: form.getValues(), fromJd })
  })

  return (
    <form
      noValidate
      className="flex max-w-3xl flex-col gap-5"
      onSubmit={(event) => {
        void form.handleSubmit((next) => {
          if (!jd) {
            setJdMissing(true)
            reattach.current?.querySelector("input")?.focus()
            return
          }
          post.mutate(
            { values: next, jd },
            {
              onSuccess: (job) => {
                posted.current = true
                onPosted()
                toast.success(t("post.posted"))
                go(
                  job.id
                    ? href("/employer/jobs/:jobId", { jobId: job.id })
                    : href("/employer/jobs")
                )
              },
              onError: (error) => {
                showServerErrors(error)
              },
            }
          )
        })(event)
      }}
    >
      {jdChecked && !jd && (
        <div
          ref={reattach}
          className="settle flex flex-col gap-4 rounded-2xl border bg-card p-5 sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-brand-text">
              {t("post.reattach.title")}
            </h2>
            <p className="text-sm text-pretty text-muted-foreground">
              {t("post.reattach.body")}
            </p>
          </div>
          <FileDropzone
            label={t("post.jdLabel")}
            rules={JD_RULES}
            value={jd}
            error={jdMissing ? t("post.needFileToPost") : undefined}
            onSelect={(file) => {
              onJd(file)
              if (file) setJdMissing(false)
            }}
          />
        </div>
      )}

      <JobForm form={form} industries={industries} fromJd={fromJd} isNew />

      {post.isError && (
        <ErrorAlert>
          <CircleAlert />
          <AlertDescription>{t("post.submitFailed")}</AlertDescription>
        </ErrorAlert>
      )}

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-x-3 gap-y-2 rounded-2xl border bg-background/95 p-3 backdrop-blur-sm supports-backdrop-filter:bg-background/80">
        <div className="me-auto flex items-center gap-3">
          <DraftSaved saves={saves} />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={onStartOver}
          >
            <RotateCcw />
            {t("post.startOver")}
          </Button>
        </div>
        {unresolved.length > 0 && (
          <Button
            type="button"
            variant="link"
            className="text-destructive"
            onClick={() => {
              form.setFocus(unresolved[0] as keyof JobValues)
            }}
          >
            <CircleAlert />
            {t("post.needsAttention", { count: unresolved.length })}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => {
            setPreviewing(true)
          }}
        >
          <Eye />
          {t("post.preview")}
        </Button>
        <Button type="submit" size="lg" disabled={post.isPending}>
          {post.isPending && <Spinner />}
          {post.isPending ? t("post.submitting") : t("post.submit")}
        </Button>
      </div>

      <Sheet open={previewing} onOpenChange={setPreviewing}>
        <SheetContent side={side} className="w-full gap-0 sm:max-w-lg">
          <SheetHeader className="border-b">
            <SheetTitle className="text-lg text-brand-text">
              {values.title.trim() || t("preview.title")}
            </SheetTitle>
            <SheetDescription>{t("preview.lead")}</SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto p-4">
            <JobView values={values} industries={industries} />
          </div>
        </SheetContent>
      </Sheet>
    </form>
  )
}
