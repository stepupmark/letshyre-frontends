import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { EmptyState } from "@/components/empty-state"
import { GuideLink } from "@/components/guide-link"
import { PageHeader } from "@/components/page-header"
import { LoadError } from "@/components/query-state"
import { UnlockPanel } from "@/features/candidate-unlock"
import { EmptyJobsArt, JobPicker, useJobParam } from "@/features/employer-jobs"
import {
  markUnlocked,
  MatchList,
  NoMatchesArt,
  PoolOverview,
  PoolSkeleton,
} from "@/features/job-matches"
import { namespaces } from "@/lib/i18n"
import { buttonLink } from "@/lib/button-link"

export const handle = { crumb: "candidatePool" } as const

export const clientMiddleware = [namespaces(["jobs", "matches", "unlock"])]

// a new list starts unfiltered, with no one open
const RESET = ["band", "candidate", "page"]

export default function CandidatePoolPage() {
  const { t } = useTranslation(["unlock", "common"])
  const queryClient = useQueryClient()
  const job = useJobParam(RESET)

  return (
    <div className="flex flex-col gap-8">
      <title>{`${t("pool.title")} · ${t("common:appName")}`}</title>
      <PageHeader title={t("pool.title")} description={t("pool.lead")} />

      {job.jobs.isError ? (
        <LoadError
          title={t("pool.jobsFailed")}
          onRetry={() => void job.jobs.refetch()}
          retrying={job.jobs.isRefetching}
        />
      ) : job.pending ? (
        <PoolSkeleton />
      ) : job.choices.length === 0 && !job.missing ? (
        <EmptyState
          art={<EmptyJobsArt />}
          title={t("pool.noJobsTitle")}
          description={t("pool.noJobsBody")}
          action={
            <div className="flex flex-col items-center gap-3">
              <AppLink to={href("/employer/jobs/new")} className={buttonLink()}>
                <Plus />
                {t("pool.postJob")}
              </AppLink>
              <GuideLink chapter="post" />
            </div>
          }
        />
      ) : (
        <>
          <JobPicker
            label={t("pool.job")}
            placeholder={t("pool.chooseJob")}
            choices={job.choices}
            value={job.missing ? undefined : job.jobId}
            onChange={job.choose}
          />

          {job.missing ? (
            <EmptyState
              title={t("pool.missingTitle")}
              description={t("pool.missingBody")}
              action={
                job.firstOpen && (
                  <Button
                    onClick={() => {
                      if (job.firstOpen) job.choose(job.firstOpen)
                    }}
                  >
                    {t("pool.firstOpen")}
                  </Button>
                )
              }
            />
          ) : (
            job.jobId && (
              <>
                <PoolOverview jobId={job.jobId} />
                <MatchList
                  key={job.jobId}
                  jobId={job.jobId}
                  actions={(match) => (
                    <UnlockPanel
                      candidateId={match.candidate_id}
                      name={match.candidate_name ?? ""}
                      matchedRole={match.ai_match?.role_applied}
                      onUnlocked={(count) =>
                        markUnlocked(queryClient, match.candidate_id, count)
                      }
                    />
                  )}
                  empty={
                    <EmptyState
                      art={<NoMatchesArt />}
                      title={t("pool.emptyTitle")}
                      description={t("pool.emptyBody")}
                      action={<GuideLink chapter="pool" />}
                    />
                  }
                />
              </>
            )
          )}
        </>
      )}
    </div>
  )
}
