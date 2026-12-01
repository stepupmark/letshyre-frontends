import { useQuery, useQueryClient } from "@tanstack/react-query"

import { candidateJobsKeys, jobQuery } from "../queries/candidate-jobs.queries"
import type { JobsPage } from "../types"

const isPage = (value: unknown): value is JobsPage =>
  typeof value === "object" && value !== null && "jobs" in value

/** The job's full record, shown straight away from the list it was opened from. */
export function useJob(id: string | null) {
  const client = useQueryClient()
  return useQuery({
    ...jobQuery(id ?? ""),
    enabled: id !== null,
    placeholderData: () =>
      [candidateJobsKeys.find, candidateJobsKeys.applications]
        .flatMap((queryKey) => client.getQueriesData({ queryKey }))
        .flatMap(([, page]) => (isPage(page) ? page.jobs : []))
        .find((job) => job.id === id),
  })
}
