import { useQuery } from "@tanstack/react-query"

import { isRecordId, ownScorecardsQuery } from "@/features/candidate"
import { JobPage } from "@/features/candidate-jobs"
import { namespaces } from "@/lib/i18n"

import type { Route } from "./+types/job"

export const handle = { crumb: "findJobs" } as const

export const clientMiddleware = [namespaces(["candidateJobs"])]

export default function CandidateJobPage({ params }: Route.ComponentProps) {
  // stale at once, so coming back from the desktop app re-checks for a new interview
  const scorecards = useQuery({ ...ownScorecardsQuery(), staleTime: 0 })
  return (
    <JobPage
      key={params.jobId}
      jobId={isRecordId(params.jobId) ? params.jobId : null}
      interviews={scorecards.data?.length}
      onRecheck={() => void scorecards.refetch()}
    />
  )
}
