import { dateTimeFormat, dirFor, relativeTimeFormat } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Calendar } from "@workspace/ui/components/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { useQuery } from "@tanstack/react-query"
import { CalendarDays } from "lucide-react"

import { calendarLocaleQuery } from "@/lib/calendar-locale"
import { parseIsoDate, startOfToday } from "@/lib/date"

export interface CalendarRange {
  min: Date
  max: Date
}

export function DatePopover({
  value,
  range,
  open,
  onOpenChange,
  onPick,
}: {
  value: string
  range: CalendarRange
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (date: Date) => void
}) {
  const { t } = useTranslation("common")
  const locale = useLocale()
  const picked = parseIsoDate(value) ?? undefined
  const today = startOfToday()
  const dates = useQuery({ ...calendarLocaleQuery(locale), enabled: open })
  const format = (options: Intl.DateTimeFormatOptions) => (date: Date) =>
    dateTimeFormat(locale, options).format(date)

  const fullDate = format({ dateStyle: "full" })

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        aria-label={t("date.open")}
        className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-brand-muted aria-expanded:text-brand-text"
      >
        <CalendarDays className="size-4" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-1">
        <Calendar
          mode="single"
          required
          captionLayout="dropdown"
          locale={dates.data}
          dir={dirFor(locale)}
          selected={picked}
          defaultMonth={picked ?? (today > range.max ? range.max : today)}
          startMonth={range.min}
          endMonth={range.max}
          disabled={[{ before: range.min }, { after: range.max }]}
          labels={{
            labelNav: () => t("date.month"),
            labelNext: () => t("date.nextMonth"),
            labelPrevious: () => t("date.previousMonth"),
            labelMonthDropdown: () => t("date.month"),
            labelYearDropdown: () => t("date.year"),
            labelGrid: format({ month: "long", year: "numeric" }),
            labelWeekday: format({ weekday: "long" }),
            labelDayButton: (day, modifiers) =>
              [
                modifiers.today && relativeTimeFormat(locale).format(0, "day"),
                fullDate(day),
                modifiers.selected && t("date.selected"),
              ]
                .filter(Boolean)
                .join(", "),
          }}
          formatters={{
            formatCaption: format({ month: "long", year: "numeric" }),
            formatMonthDropdown: format({ month: "short" }),
            formatWeekdayName: format({ weekday: "narrow" }),
          }}
          onSelect={onPick}
          className="**:data-[selected-single=true]:text-on-media [--cell-size:--spacing(8)] **:data-today:bg-transparent **:data-today:font-semibold **:data-today:text-brand-text **:data-today:ring-1 **:data-today:ring-brand/40 **:data-today:ring-inset **:data-[selected-single=true]:bg-brand **:data-[selected-single=true]:hover:bg-brand/90 **:data-today:data-selected:ring-0"
        />
      </PopoverContent>
    </Popover>
  )
}
