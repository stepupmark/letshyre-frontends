import { useTranslation } from "@workspace/i18n/react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { PageHeader } from "@/components/page-header"
import { LoadError } from "@/components/query-state"
import {
  InterviewAttempts,
  LatestScorecard,
  ownScorecardsQuery,
} from "@/features/candidate"
import { AppliedJobs, NewJobs, NextStep } from "@/features/candidate-jobs"
import { useDelayed } from "@/hooks/use-delayed"
import { namespaces } from "@/lib/i18n"

export const handle = { crumb: "home" } as const

export const clientMiddleware = [namespaces(["candidateJobs", "candidate"])]

export default function CandidateHomePage() {
  const { t } = useTranslation(["candidateJobs", "candidate", "common"])
  const scorecards = useQuery(ownScorecardsQuery())
  const skeleton = useDelayed(scorecards.isPending)
  const [enter] = useState(scorecards.isPending)
  const latest = scorecards.data?.[0]

  return (
    <div className="flex flex-col gap-8">
      <title>{`${t("home.title")} · ${t("common:appName")}`}</title>
      <PageHeader
        title={t("home.title")}
        description={t("home.lead")}
        actions={<InterviewAttempts />}
      />
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-10 sm:gap-12">
          {scorecards.data ? (
            <NextStep interviewed={scorecards.data.length > 0} />
          ) : scorecards.isError ? (
            <LoadError
              title={t("candidate:list.errorTitle")}
              body={t("candidate:list.errorBody")}
              onRetry={() => void scorecards.refetch()}
              retrying={scorecards.isRefetching}
            />
          ) : (
            skeleton && <Skeleton className="h-32 rounded-lg" />
          )}
          <AppliedJobs />
          <NewJobs />
        </div>
        {latest && (
          <LatestScorecard item={latest} enter={enter} variant="outline" />
        )}
      </div>
    </div>
  )
}
