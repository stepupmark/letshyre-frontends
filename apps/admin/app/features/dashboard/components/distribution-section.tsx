import { useQuery, type UseQueryResult } from "@tanstack/react-query"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Progress } from "@workspace/ui/components/progress"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ErrorState } from "@/components/feedback/error-state"
import { EmptyState } from "@/components/feedback/empty-state"
import { formatNumber } from "@/lib/format"

import { dashboardQueries } from "../queries/dashboard.queries"
import type { Share } from "../schemas/dashboard.schema"
import { DashboardSection } from "./section"

const TOP = 8

function ShareCard({
  title,
  query,
}: {
  title: string
  query: UseQueryResult<Share[]>
}) {
  const shares = query.data ?? []
  const top = shares[0]

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {top && top.percentage !== null
            ? `${top.label} leads with ${top.percentage}% of candidates.`
            : "Share of candidates."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {query.isError ? (
          <ErrorState
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : query.isPending ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-8 w-full" />
            ))}
          </div>
        ) : !shares.length ? (
          <EmptyState
            title="No data yet"
            description="This fills in as candidates complete their profiles."
          />
        ) : (
          <ul className="space-y-3">
            {shares.slice(0, TOP).map((share) => (
              <li key={share.label} className="space-y-1.5">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="truncate">{share.label}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {share.percentage === null ? "—" : `${share.percentage}%`} ·{" "}
                    {formatNumber(share.count)}
                  </span>
                </div>
                {share.percentage !== null && (
                  <Progress
                    value={Math.min(share.percentage, 100)}
                    aria-label={`${share.label}, ${share.percentage}% of candidates`}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export function DistributionSection() {
  const skills = useQuery(dashboardQueries.skills())
  const technologies = useQuery(dashboardQueries.technologies())

  return (
    <DashboardSection title="Skills">
      <div className="grid gap-4 lg:grid-cols-2">
        <ShareCard title="Top skills" query={skills} />
        <ShareCard title="Top technologies" query={technologies} />
      </div>
    </DashboardSection>
  )
}
