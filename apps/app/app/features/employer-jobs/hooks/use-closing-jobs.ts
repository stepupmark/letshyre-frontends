import { useQuery } from "@tanstack/react-query"

import { closingSoon } from "../lib/employer-jobs"
import { allJobsQuery, jobsQuery } from "../queries/employer-jobs.queries"

/** Undefined until every job has loaded. The dashboard already lists the first page; the rest load only when there are more. */
export function useClosingJobs() {
  const first = useQuery(jobsQuery({ page: 1, tab: "all" }))
  const more = (first.data?.total_pages ?? 1) > 1
  const all = useQuery({ ...allJobsQuery(), enabled: more })
  const jobs = more ? all.data : first.data?.results
  return jobs && closingSoon(jobs)
}
