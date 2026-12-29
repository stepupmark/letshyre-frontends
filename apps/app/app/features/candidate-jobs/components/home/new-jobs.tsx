import { useTranslation } from "@workspace/i18n/react"
import { useQuery } from "@tanstack/react-query"
import { href } from "react-router"

import { LoadError } from "@/components/query-state"
import { useDelayed } from "@/hooks/use-delayed"

import { EMPTY_SEARCH } from "../../lib/search"
import { findJobsQuery } from "../../queries/candidate-jobs.queries"
import { ApplicationsSkeleton } from "../application-list"
import { JobCard } from "../job-card"
import { HomeSection } from "./home-section"

const SHOWN = 3

export function NewJobs() {
  const { t } = useTranslation("candidateJobs")
  const query = useQuery(findJobsQuery({ ...EMPTY_SEARCH, hideApplied: true }))
  const skeleton = useDelayed(query.isPending)
  const jobs = query.data?.jobs.slice(0, SHOWN)

  // no heading over nothing: not while it loads quickly, and not when the list is empty
  if (jobs?.length === 0 || (query.isPending && !skeleton)) return null

  return (
    <HomeSection
      title={t("home.newJobs")}
      link={{ to: href("/candidate/jobs"), label: t("home.seeAll") }}
    >
      {jobs ? (
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} query="" />
            </li>
          ))}
        </ul>
      ) : query.isError ? (
        <LoadError
          onRetry={() => void query.refetch()}
          retrying={query.isRefetching}
        />
      ) : (
        <ApplicationsSkeleton />
      )}
    </HomeSection>
  )
}
