import { useLocale } from "@workspace/i18n/react"
import * as m from "motion/react-m"

import { formatScore } from "@/lib/format"
import { duration, ease } from "@/lib/motion"

export function Meter({
  label,
  value,
  missing,
  index = 0,
}: {
  label: string
  value: number | null
  missing: string
  index?: number
}) {
  const locale = useLocale()
  const clamped = value === null ? null : Math.min(100, Math.max(0, value))
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_3rem] items-center gap-x-3 gap-y-1.5 text-sm sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_3rem]">
      <span className="text-pretty text-muted-foreground">{label}</span>
      <span className="col-span-2 row-start-2 h-1.5 overflow-hidden rounded-full bg-muted sm:col-span-1 sm:col-start-2 sm:row-start-1 print:border">
        {clamped !== null && (
          <span className="block h-full" style={{ width: `${clamped}%` }}>
            <m.span
              className="block h-full origin-left rounded-full bg-brand rtl:origin-right print:transform-none!"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: duration.slow,
                ease,
                delay: index * 0.04,
              }}
            />
          </span>
        )}
      </span>
      <span className="col-start-2 row-start-1 text-end tabular-nums sm:col-start-3">
        {clamped === null ? (
          <>
            <span aria-hidden="true" className="text-muted-foreground">
              —
            </span>
            <span className="sr-only">{missing}</span>
          </>
        ) : (
          formatScore(clamped, locale)
        )}
      </span>
    </li>
  )
}
