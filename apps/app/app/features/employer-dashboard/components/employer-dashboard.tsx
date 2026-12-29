import { useTranslation } from "@workspace/i18n/react"
import { useQuery } from "@tanstack/react-query"
import type { ReactNode } from "react"

import { LoadError, RefreshNote } from "@/components/query-state"
import { useDelayed } from "@/hooks/use-delayed"
import { creditsQuery } from "@/lib/credits"

import { useSetupHidden } from "../hooks/use-setup-hidden"
import { attentionOf, type ClosingJob } from "../lib/employer-dashboard"
import { cardsQuery } from "../queries/employer-dashboard.queries"
import { AttentionList } from "./attention-list"
import { CreditsCard } from "./credits-card"
import { SummarySkeleton } from "./dashboard-skeleton"
import { HiringSummary } from "./hiring-summary"
import { SetupChecklist } from "./setup-checklist"

export function EmployerDashboard({
  recent,
  closing,
}: {
  recent?: ReactNode
  /** undefined until the jobs load */
  closing: ClosingJob[] | undefined
}) {
  const { t } = useTranslation("dashboard")
  const cards = useQuery(cardsQuery())
  const credits = useQuery(creditsQuery())
  const skeleton = useDelayed(cards.isPending)
  const setup = useSetupHidden()
  const data = cards.data
  const openJobs = data?.active_jobs ?? 0
  const closedJobs = data?.in_active_jobs ?? 0
  // the checklist already asks for the first job
  const attention = data
    ? attentionOf({
        credits: credits.data?.available_credits,
        openJobs,
        closedJobs,
        closing: closing ?? [],
      }).filter((item) => item.key !== "noJobs" || setup.hidden)
    : []

  const caughtUp =
    attention.length === 0 &&
    openJobs + closedJobs > 0 &&
    closing !== undefined &&
    credits.data !== undefined

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-10 sm:gap-12">
        {data && cards.isError && (
          <RefreshNote
            onRetry={() => void cards.refetch()}
            retrying={cards.isFetching}
          />
        )}
        {data && !setup.hidden && (
          <SetupChecklist
            hasJobs={openJobs + closedJobs > 0}
            onHide={setup.hide}
          />
        )}
        {data ? (
          <HiringSummary
            openJobs={openJobs}
            closedJobs={closedJobs}
            applications={data.total_applications ?? 0}
            caughtUp={caughtUp}
          />
        ) : cards.isError ? (
          <LoadError
            title={t("stats.errorTitle")}
            body={t("stats.errorBody")}
            onRetry={() => void cards.refetch()}
            retrying={cards.isFetching}
          />
        ) : (
          skeleton && <SummarySkeleton />
        )}
        <AttentionList
          items={attention}
          credits={credits.data?.available_credits}
          closedJobs={closedJobs}
        />
        {recent}
      </div>
      <div className="lg:sticky lg:top-20">
        <CreditsCard
          credits={credits}
          usedPercent={data?.credits?.usage_percent}
        />
      </div>
    </div>
  )
}
