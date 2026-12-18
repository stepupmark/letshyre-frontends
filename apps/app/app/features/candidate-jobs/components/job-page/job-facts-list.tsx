import { dateTimeFormat, numberFormat } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import {
  BriefcaseBusiness,
  CalendarClock,
  Factory,
  Layers,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { useId } from "react"

import { useJobFacts } from "../../hooks/use-job-facts"
import { type JobDetail } from "../../schemas/candidate-jobs.schema"

const dateOf = (raw: string | null | undefined, locale: string) => {
  const date = raw ? new Date(`${raw.slice(0, 10)}T00:00:00`) : null
  return date && Number.isFinite(date.getTime())
    ? dateTimeFormat(locale, { dateStyle: "medium" }).format(date)
    : null
}

export function JobFactsList({ job }: { job: JobDetail }) {
  const { t } = useTranslation("candidateJobs")
  const locale = useLocale()
  const facts = useJobFacts(job)
  const headingId = useId()
  const openings = job.number_of_openings
  const rows: {
    key: "salary" | "experience" | "type" | "industry" | "openings" | "deadline"
    icon: LucideIcon
    value: string | null | undefined
  }[] = [
    { key: "salary", icon: Wallet, value: facts.salary },
    { key: "experience", icon: BriefcaseBusiness, value: facts.experience },
    { key: "type", icon: Layers, value: facts.type },
    { key: "industry", icon: Factory, value: job.industry_type },
    {
      key: "openings",
      icon: Users,
      value: openings ? numberFormat(locale).format(openings) : null,
    },
    {
      key: "deadline",
      icon: CalendarClock,
      value: dateOf(job.deadline, locale),
    },
  ]
  const shown = rows.filter((row) => row.value)
  if (shown.length === 0) return null

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-lg border p-4"
    >
      <h2 id={headingId} className="text-base font-semibold">
        {t("detail.facts")}
      </h2>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
        {shown.map(({ key, icon: Icon, value }) => (
          <div key={key} className="flex min-w-0 flex-col gap-0.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {t(`detail.${key}`)}
            </dt>
            <dd
              className="ps-5.5 text-sm font-medium wrap-break-word"
              dir={key === "salary" ? "ltr" : undefined}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
