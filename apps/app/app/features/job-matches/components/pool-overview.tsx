import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQuery } from "@tanstack/react-query"
import { useId } from "react"

import { AnimatedNumber } from "@/components/animated-number"
import { useDelayed } from "@/hooks/use-delayed"

import { bandCounts } from "../lib/job-matches"
import { matchesQuery } from "../queries/job-matches.queries"

export function PoolOverview({ jobId }: { jobId: string }) {
  const { t } = useTranslation("matches")
  const query = useQuery(matchesQuery(jobId))
  const data = query.data
  const counts = data && bandCounts(data.matches)
  const matched = data?.matched_candidates_count ?? counts?.all ?? 0
  const total = data?.total_candidates
  const slow = useDelayed(query.isLoading, 5000)

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {data && total != null ? t("overview.summary", { matched, total }) : ""}
      </p>
      {query.isPending ? (
        <div className="flex flex-col gap-2">
          <OverviewSkeleton />
          {slow && (
            <p
              role="status"
              className="text-sm text-pretty text-muted-foreground"
            >
              {t("overview.slow")}
            </p>
          )}
        </div>
      ) : !counts || counts.all === 0 ? null : (
        <Overview
          title={t("overview.matched")}
          matched={matched}
          total={total}
          top={counts.strong}
          shown={counts.all}
        />
      )}
    </>
  )
}

function Overview({
  title,
  matched,
  total,
  top,
  shown,
}: {
  title: string
  matched: number
  total: number | null | undefined
  top: number
  shown: number
}) {
  const { t } = useTranslation("matches")
  const locale = useLocale()
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 rounded-lg border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-sm text-muted-foreground">
          {title}
        </h2>
        <p className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold tracking-tight text-brand-text">
            <AnimatedNumber value={matched} locale={locale} from={0} />
          </span>
          {total != null && (
            <span className="text-sm text-muted-foreground tabular-nums">
              {t("overview.ofTotal", { total })}
            </span>
          )}
        </p>
        {shown < matched && (
          <p className="text-xs text-muted-foreground tabular-nums">
            {t("overview.showing", { shown, matched })}
          </p>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        <Trans
          t={t}
          i18nKey="overview.top"
          values={{ count: top }}
          components={{
            n: <span className="font-semibold text-brand-text tabular-nums" />,
          }}
        />
      </p>
    </section>
  )
}

function OverviewSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-wrap items-end justify-between gap-4 rounded-lg border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-28" />
      </div>
      <Skeleton className="h-4 w-40" />
    </div>
  )
}
