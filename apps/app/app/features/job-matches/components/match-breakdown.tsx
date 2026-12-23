import { useLocale, useTranslation } from "@workspace/i18n/react"
import { cn } from "@workspace/ui/lib/utils"
import * as m from "motion/react-m"

import { formatScorePercent } from "@/lib/format"
import { duration, ease } from "@/lib/motion"

import { bestInterview, matchScore } from "../lib/job-matches"
import type { Match } from "../schemas/job-matches.schema"

export function MatchBreakdown({
  match,
  className,
}: {
  match: Match
  className?: string
}) {
  const { t } = useTranslation("matches")
  const locale = useLocale()
  const percent = (value: number) => formatScorePercent(value, locale)
  const ai = match.ai_match
  const parts = [
    { key: "role", label: t("scores.role"), value: ai?.role_match_score },
    { key: "skills", label: t("scores.skills"), value: ai?.skills_match_score },
    {
      key: "interview",
      label: t("scores.interview"),
      value: bestInterview(match),
    },
  ]

  return (
    <div className={cn("flex w-full items-center gap-5", className)}>
      <p className="flex shrink-0 flex-col-reverse">
        <span className="text-xs text-muted-foreground">{t("scores.ai")}</span>
        <span className="text-2xl font-semibold tracking-tight text-brand-text tabular-nums">
          {percent(matchScore(match))}
        </span>
      </p>
      <dl className="grid min-w-36 flex-1 grid-cols-[auto_1fr_auto] gap-x-2 gap-y-1.5 text-xs">
        {parts.map((part, i) => (
          <Part
            key={part.key}
            label={part.label}
            value={part.value}
            format={percent}
            delay={i * 0.06}
          />
        ))}
      </dl>
    </div>
  )
}

function Part({
  label,
  value,
  format,
  delay,
}: {
  label: string
  value: number | null | undefined
  format: (value: number) => string
  delay: number
}) {
  const known = value != null
  const n = known ? Math.min(100, Math.max(0, value)) : 0
  return (
    <div className="col-span-3 grid grid-cols-subgrid items-center">
      <dt className="text-muted-foreground">{label}</dt>
      <span
        aria-hidden="true"
        className="block h-1.5 overflow-hidden rounded-full bg-brand-muted"
      >
        <span className="block h-full" style={{ width: `${n}%` }}>
          <m.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: duration.slow, ease, delay }}
            className="block h-full origin-left rounded-full bg-brand rtl:origin-right"
          />
        </span>
      </span>
      <dd className="min-w-8 text-end font-medium tabular-nums">
        {known ? format(n) : "—"}
      </dd>
    </div>
  )
}
