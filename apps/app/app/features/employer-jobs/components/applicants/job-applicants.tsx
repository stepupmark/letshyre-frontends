import { useTranslation } from "@workspace/i18n/react"
import { useQuery } from "@tanstack/react-query"
import { useReducedMotion } from "motion/react"
import { useId, useRef } from "react"
import { href, useSearchParams } from "react-router"

import { AppLink } from "@/components/app-link"
import { EmptyState } from "@/components/empty-state"
import { Pager } from "@/components/pager"
import { LoadError, RefreshNote } from "@/components/query-state"
import { useDelayed } from "@/hooks/use-delayed"
import { buttonLink } from "@/lib/button-link"

import { applicantsQuery } from "../../queries/employer-jobs.queries"
import { ApplicantList, ApplicantsSkeleton } from "./applicant-list"

const pageOf = (params: URLSearchParams) => {
  const page = Number.parseInt(params.get("page") ?? "", 10)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function JobApplicants({ jobId }: { jobId: string }) {
  const { t } = useTranslation("jobs")
  const [params, setParams] = useSearchParams()
  const page = pageOf(params)
  const query = useQuery(applicantsQuery(jobId, page))
  const skeleton = useDelayed(query.isPending)
  const reduceMotion = useReducedMotion()
  const heading = useRef<HTMLHeadingElement>(null)
  const headingId = useId()
  const total = query.data?.total

  const goTo = (next: number) => {
    setParams((prev) => {
      const search = new URLSearchParams(prev)
      if (next === 1) search.delete("page")
      else search.set("page", String(next))
      return search
    })
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({
      block: "start",
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1
          ref={heading}
          id={headingId}
          tabIndex={-1}
          className="text-2xl font-semibold tracking-tight text-balance text-brand-text outline-none sm:text-3xl"
        >
          {t("applicants.title")}
        </h1>
        <p
          aria-live="polite"
          className="min-h-6 text-muted-foreground tabular-nums"
        >
          {total === undefined || total === null
            ? null
            : total
              ? t("applicants.lead", { count: total })
              : t("applicants.leadEmpty")}
        </p>
      </div>

      {query.isRefetchError && (
        <RefreshNote
          onRetry={() => void query.refetch()}
          retrying={query.isRefetching}
        />
      )}

      {query.isError && !query.data ? (
        <LoadError
          onRetry={() => void query.refetch()}
          retrying={query.isRefetching}
        />
      ) : !query.data ? (
        skeleton && <ApplicantsSkeleton />
      ) : query.data.applicants.length === 0 ? (
        <EmptyState
          title={t("applicants.emptyTitle")}
          description={t("applicants.emptyBody")}
          action={
            <AppLink
              to={`${href("/employer/candidates")}?jobId=${jobId}`}
              className={buttonLink({ variant: "outline" })}
            >
              {t("applicants.pool")}
            </AppLink>
          }
        />
      ) : (
        <ApplicantList
          applicants={query.data.applicants}
          stale={query.isFetching && query.isPlaceholderData}
          labelledBy={headingId}
        />
      )}

      {query.data && (
        <Pager page={page} pages={query.data.pages} onPage={goTo} />
      )}
    </div>
  )
}
