import { useTranslation } from "@workspace/i18n/react"
import { useQuery } from "@tanstack/react-query"
import { href } from "react-router"

import { LoadError } from "@/components/query-state"
import { useDelayed } from "@/hooks/use-delayed"

import { applicationsQuery } from "../../queries/candidate-jobs.queries"
import { ApplicationList, ApplicationsSkeleton } from "../application-list"
import { HomeSection } from "./home-section"

const SHOWN = 3

export function AppliedJobs() {
  const { t } = useTranslation("candidateJobs")
  const query = useQuery(applicationsQuery("Applied", 1))
  const skeleton = useDelayed(query.isPending)
  const jobs = query.data?.jobs.slice(0, SHOWN)

  // no heading over nothing: not while it loads quickly, and not when the list is empty
  if (jobs?.length === 0 || (query.isPending && !skeleton)) return null

  return (
    <HomeSection
      title={t("home.applied")}
      link={{ to: href("/candidate/applications"), label: t("home.seeAll") }}
    >
      {jobs ? (
        <ApplicationList jobs={jobs} query="" stale={false} />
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
