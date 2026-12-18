import {
  dateTimeFormat,
  numberFormat,
  relativeTimeFormat,
} from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import type { ReactNode } from "react"
import { useWatch, type UseFormReturn } from "react-hook-form"

import { TextField } from "@/components/text-field"
import { checkOnBlur } from "@/lib/forms"

import { daysFromToday, today, type JobValues } from "../../lib/job-values"

const PICKS = [14, 30, 60] as const

const daysLabel = (days: number, locale: string) =>
  numberFormat(locale, {
    style: "unit",
    unit: "day",
    unitDisplay: "long",
  }).format(days)

// "in 26,683 days" reads worse than "in 73 years"
const roughly = (days: number): [number, Intl.RelativeTimeFormatUnit] => {
  if (days < 14) return [days, "day"]
  if (days < 60) return [Math.round(days / 7), "week"]
  if (days < 730) return [Math.round(days / 30.44), "month"]
  return [Math.round(days / 365.25), "year"]
}

function useClosesText(value: string) {
  const { t } = useTranslation("jobs")
  const locale = useLocale()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const days = Math.round(
    (Date.parse(value) - Date.parse(today())) / 86_400_000
  )
  if (!Number.isFinite(days) || days < 0) return undefined
  return t("form.deadlineCloses", {
    date: dateTimeFormat(locale, {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(value)),
    relative: relativeTimeFormat(locale, { numeric: "auto" }).format(
      ...roughly(days)
    ),
  })
}

export function DeadlineField({
  form,
  label,
  isNew,
}: {
  form: UseFormReturn<JobValues>
  label: ReactNode
  isNew: boolean
}) {
  const { t } = useTranslation("jobs")
  const locale = useLocale()
  const value = useWatch({ control: form.control, name: "deadline" })
  const error = form.formState.errors.deadline?.message
  const closes = useClosesText(value)

  return (
    <div className="flex flex-col gap-3">
      <div className="sm:w-1/2">
        <TextField
          label={label}
          error={error}
          hint={closes}
          type="date"
          min={isNew ? today() : undefined}
          max="9999-12-31"
          {...checkOnBlur(form, "deadline")}
        />
      </div>
      <div
        role="group"
        aria-label={t("form.deadlinePicks")}
        className="flex flex-wrap gap-2"
      >
        {PICKS.map((days) => {
          const date = daysFromToday(days)
          return (
            <Button
              key={days}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={value === date}
              onClick={() => {
                form.setValue("deadline", date, {
                  shouldDirty: true,
                  shouldValidate: Boolean(error),
                })
              }}
            >
              {daysLabel(days, locale)}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
