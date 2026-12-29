import { useTranslation } from "@workspace/i18n/react"
import {
  useIsMutating,
  useMutation,
  useQueryClient,
  type MutateOptions,
} from "@tanstack/react-query"
import { href, useNavigate } from "react-router"
import { toast } from "sonner"

import { errorToast } from "@/lib/error-toast"

import { applyProblem, missingInterview } from "../lib/apply-error"
import { candidateJobsKeys } from "../queries/candidate-jobs.queries"
import { applyForJob } from "../services/candidate-jobs.service"
import { type JobDetail } from "../schemas/candidate-jobs.schema"
import { type JobsPage } from "../types"

export function useApply(
  jobId: string,
  { onNeedsInterview }: { onNeedsInterview: () => void }
) {
  const { t } = useTranslation("candidateJobs")
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const mutationKey = ["apply", jobId]
  const isPending = useIsMutating({ mutationKey }) > 0

  const markApplied = async () => {
    queryClient.setQueriesData<JobsPage>(
      { queryKey: candidateJobsKeys.find },
      (page) =>
        page && {
          ...page,
          jobs: page.jobs.map((job) =>
            job.id === jobId ? { ...job, status: "Applied" } : job
          ),
        }
    )
    queryClient.setQueryData<JobDetail>(
      candidateJobsKeys.job(jobId),
      (job) => job && { ...job, status: "Applied" }
    )
    await queryClient.invalidateQueries({
      queryKey: candidateJobsKeys.applications,
    })
  }

  const mutation = useMutation({
    mutationKey,
    mutationFn: () => applyForJob(jobId),
    onSuccess: async () => {
      toast.success(t("apply.done"), {
        action: {
          label: t("apply.track"),
          onClick: () => void navigate(href("/candidate/applications")),
        },
      })
      await markApplied()
    },
    onError: async (error) => {
      // retrying can't help; the apply panel explains what to do instead
      if (missingInterview(error)) onNeedsInterview()
      // applied in another tab, or the list was stale
      else if (applyProblem(error) === "alreadyApplied") await markApplied()
      else errorToast(t("apply.failed"))
    },
  })

  return {
    isPending,
    isError: mutation.isError,
    apply: (options?: MutateOptions) => {
      // isPending only updates on the next render, too late for a double tap
      if (queryClient.isMutating({ mutationKey }) === 0)
        mutation.mutate(undefined, options)
    },
  }
}
