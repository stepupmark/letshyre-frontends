import { useQuery } from "@tanstack/react-query"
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
import { topRoles } from "../utils/roles"
import { DashboardSection } from "./section"

const ROLES_SHOWN = 8

export function InterviewSection() {
  const insights = useQuery(dashboardQueries.interview())

  let content
  if (insights.isError)
    content = (
      <ErrorState
        error={insights.error}
        onRetry={() => void insights.refetch()}
        className="rounded-xl border"
      />
    )
  else if (!insights.data)
    content = (
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  else {
    const { role_wise_performance: roles, pass_fail_ratio: ratio } =
      insights.data
    content = (
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Score by role</CardTitle>
            <CardDescription>
              Average AI interview score out of 100, highest first
              {roles.length > ROLES_SHOWN &&
                `. Top ${ROLES_SHOWN} of ${formatNumber(roles.length)} roles`}
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            {roles.length ? (
              <ul className="space-y-3">
                {topRoles(roles, ROLES_SHOWN).map((role, index) => (
                  <li key={index} className="space-y-1.5">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="truncate">{role.role}</span>
                      <span className="shrink-0 text-muted-foreground">
                        <span className="font-medium text-foreground tabular-nums">
                          {role.avg_score === null
                            ? "—"
                            : Math.round(role.avg_score)}
                        </span>
                        {" · "}
                        {formatNumber(role.total_candidates)}{" "}
                        {role.total_candidates === 1
                          ? "candidate"
                          : "candidates"}
                      </span>
                    </div>
                    {role.avg_score !== null && (
                      <Progress
                        value={Math.min(role.avg_score, 100)}
                        aria-label={`${role.role}, average score`}
                      />
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No interviews yet"
                description="Scores by role appear once candidates finish AI interviews."
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pass rate</CardTitle>
            <CardDescription>Across all AI interviews.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {ratio ? (
              <>
                <p className="text-4xl font-semibold tracking-tight text-brand-text">
                  {ratio.pass_percentage === null
                    ? "—"
                    : `${Math.round(ratio.pass_percentage)}%`}
                </p>
                {ratio.pass_percentage !== null && (
                  <Progress
                    value={ratio.pass_percentage}
                    aria-label="Pass rate"
                  />
                )}
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Passed</dt>
                    <dd className="font-medium tabular-nums">
                      {formatNumber(ratio.pass_count)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Failed</dt>
                    <dd className="font-medium tabular-nums">
                      {formatNumber(ratio.fail_count)}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <EmptyState
                title="No results yet"
                description="Pass and fail counts appear after the first interviews are scored."
              />
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return <DashboardSection title="AI interviews">{content}</DashboardSection>
}
