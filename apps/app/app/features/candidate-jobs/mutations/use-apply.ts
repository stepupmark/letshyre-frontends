import { useTranslation } from "@workspace/i18n/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { href, useNavigate } from "react-router"
import { toast } from "sonner"

import { errorToast } from "@/lib/error-toast"

import { applyProblem, missingInterview } from "../lib/apply-error"
import { candidateJobsKeys } from "../queries/candidate-jobs.queries"
import { applyForJob } from "../services/candidate-jobs.service"
import { type JobDetail } from "../schemas/candidate-jobs.schema"
import { type JobsPage } from "../types"

export function useApply({
  onNeedsInterview,
}: {
  onNeedsInterview: () => void
}) {
  const { t } = useTranslation("candidateJobs")
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const markApplied = async (jobId: string) => {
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

  return useMutation({
    mutationFn: applyForJob,
    onSuccess: async (_, jobId) => {
      toast.success(t("apply.done"), {
        action: {
          label: t("apply.track"),
          onClick: () => void navigate(href("/candidate/applications")),
        },
      })
      await markApplied(jobId)
    },
    onError: async (error, jobId) => {
      // retrying can't help; the apply panel explains what to do instead
      if (missingInterview(error)) onNeedsInterview()
      // applied in another tab, or the list was stale
      else if (applyProblem(error) === "alreadyApplied")
        await markApplied(jobId)
      else errorToast(t("apply.failed"))
    },
  })
}
