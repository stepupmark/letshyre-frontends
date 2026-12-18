import { numberFormat } from "@workspace/i18n"
import { animate, useMotionValue, useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"

import { duration, ease } from "@/lib/motion"

// state, not an m.span: a count that ended before the lazy motion features loaded stuck at its start
export function AnimatedNumber({
  value,
  locale = "en",
  from,
}: {
  value: number
  locale?: string
  // start the first count here, e.g. 0 so a figure rolls up as it arrives
  from?: number
}) {
  const reduce = useReducedMotion()
  // count in the target's own steps, so 24.5 rolls up in tenths
  const step = 10 ** Math.min(2, String(value).split(".")[1]?.length ?? 0)
  const current = useMotionValue(from ?? value)
  const [shown, setShown] = useState(from ?? value)

  useEffect(() => {
    const controls = animate(current, value, {
      duration: reduce ? 0 : duration.slow,
      ease,
      onUpdate: (v) => {
        setShown(Math.round(v * step) / step)
      },
      onComplete: () => {
        setShown(value)
      },
    })
    return () => {
      controls.stop()
    }
  }, [current, value, reduce, step])

  return (
    <span className="tabular-nums">
      {numberFormat(locale, { maximumFractionDigits: 2 }).format(shown)}
    </span>
  )
}
