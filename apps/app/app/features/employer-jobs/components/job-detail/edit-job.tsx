import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useTranslation } from "@workspace/i18n/react"
import { AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { CircleAlert } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { useLeaveGuard } from "@/hooks/use-leave-guard"

import { useJobForm } from "../../hooks/use-job-form"
import type { JobValues } from "../../lib/job-values"
import type { Industry } from "../../lib/job-mapping"
import { useUpdateJob } from "../../mutations/use-job-changes"
import { JobForm } from "../form/job-form"

export function EditJob({
  jobId,
  values,
  industries,
  onDone,
}: {
  jobId: string
  values: JobValues
  industries: Industry[]
  onDone: () => void
}) {
  const { t } = useTranslation("jobs")
  const { form, showServerErrors } = useJobForm(values, { isNew: false })
  const save = useUpdateJob(jobId)
  const { blocker, release } = useLeaveGuard(form.formState.isDirty)

  return (
    <form
      noValidate
      className="flex max-w-3xl flex-col gap-5"
      onSubmit={(event) => {
        void form.handleSubmit((next) => {
          save.mutate(next, {
            onSuccess: () => {
              toast.success(t("detail.saved"))
              release()
              onDone()
            },
            onError: (error) => {
              showServerErrors(error)
            },
          })
        })(event)
      }}
    >
      <JobForm form={form} industries={industries} isNew={false} />
      {save.isError && (
        <ErrorAlert>
          <CircleAlert />
          <AlertDescription>{t("detail.saveFailed")}</AlertDescription>
        </ErrorAlert>
      )}
      <div className="sticky bottom-3 z-10 flex flex-wrap justify-end gap-2 rounded-2xl border bg-background/95 p-3 backdrop-blur-sm supports-backdrop-filter:bg-background/80">
        <Button type="button" variant="outline" size="lg" onClick={onDone}>
          {t("detail.cancel")}
        </Button>
        <Button type="submit" size="lg" disabled={save.isPending}>
          {save.isPending && <Spinner />}
          {save.isPending ? t("detail.saving") : t("detail.save")}
        </Button>
      </div>
      <ConfirmDialog
        open={blocker.state === "blocked"}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.()
        }}
        title={t("detail.discardTitle")}
        description={t("detail.discardBody")}
        confirmLabel={t("detail.discard")}
        destructive
        onConfirm={() => {
          blocker.proceed?.()
        }}
      />
    </form>
  )
}
