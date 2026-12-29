import { useLocale, useTranslation } from "@workspace/i18n/react"

import { formatYearsMonths } from "@/lib/experience"
import { StatusBadge } from "@/components/status-badge"
import { formatScoreOutOf } from "@/lib/format"
import { bandOf, toneOf } from "@/lib/score-band"

import { payOf } from "../../lib/unlocked"
import type { Unlocked } from "../../schemas/candidate-unlock.schema"

export function Blank() {
  return <span className="text-muted-foreground">—</span>
}

export function Experience({ row }: { row: Unlocked }) {
  const locale = useLocale()
  const value = row.candidate_total_experience_years
  const years =
    value === null ? null : formatYearsMonths(value, locale, "short")
  if (years === null) return <Blank />
  return <span className="tabular-nums">{years}</span>
}

export function Pay({ row }: { row: Unlocked }) {
  const { t } = useTranslation("unlock")
  const pay = payOf(row)
  if (!pay) return <Blank />
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span aria-hidden="true" dir="ltr">
        {pay.now ?? "—"}
        <span className="mx-1 text-muted-foreground">→</span>
        {pay.next ?? "—"}
      </span>
      <span className="sr-only">
        {t("list.payRead", {
          now: pay.now ?? t("list.notShared"),
          next: pay.next ?? t("list.notShared"),
        })}
      </span>
    </span>
  )
}

export function Band({ row }: { row: Unlocked }) {
  const locale = useLocale()
  const score = row.ai_overall_score
  if (score == null) return <Blank />
  return (
    <StatusBadge tone={toneOf[bandOf(score)]}>
      <bdi dir="ltr" className="tabular-nums">
        {formatScoreOutOf(score, locale)}
      </bdi>
    </StatusBadge>
  )
}
