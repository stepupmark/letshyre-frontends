import { cn } from "@workspace/ui/lib/utils"
import * as m from "motion/react-m"
import { Check } from "lucide-react"
import { useEffect, useId, useRef, type ReactNode } from "react"

import { duration, ease } from "@/lib/motion"

export type TimelineMark = "done" | "current" | "attention" | "next"

export function SuccessScreen({
  title,
  lead,
  actions,
  nextHeading,
  timeline,
}: {
  title: string
  lead: string
  actions: ReactNode
  nextHeading: string
  timeline: {
    key: string
    mark: TimelineMark
    title: string
    body: ReactNode
    extra?: ReactNode
  }[]
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const nextId = useId()

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <div className="grid items-start gap-12 py-4 lg:min-h-[60svh] lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center xl:gap-20">
      <m.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.slow, ease }}
        className="flex flex-col items-start gap-6"
      >
        <svg viewBox="0 0 56 56" aria-hidden="true" className="size-16">
          <circle cx={28} cy={28} r={28} className="pop fill-success/10" />
          <circle cx={28} cy={28} r={24} className="pop fill-success/12" />
          <circle
            cx={28}
            cy={28}
            r={20}
            pathLength={1}
            strokeWidth={2.5}
            className="draw fill-none stroke-success"
          />
          <path
            d="M19 28.5 L25.5 35 L37.5 22"
            pathLength={1}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="draw fill-none stroke-success [animation-delay:0.7s]"
          />
        </svg>
        <div className="flex flex-col gap-3">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-3xl font-semibold tracking-tight text-balance outline-none sm:text-4xl"
          >
            {title}
          </h1>
          <p className="max-w-lg text-base text-pretty text-muted-foreground">
            {lead}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">{actions}</div>
      </m.div>

      <section
        aria-labelledby={nextId}
        className="flex flex-col overflow-hidden rounded-2xl border bg-card"
      >
        <h2
          id={nextId}
          className="border-b bg-muted/30 px-6 py-4 text-base font-semibold"
        >
          {nextHeading}
        </h2>
        <ol className="flex flex-col p-6">
          {timeline.map(({ key, mark, title: stepTitle, body, extra }, i) => {
            const now = mark === "current" || mark === "attention"
            return (
              <m.li
                key={key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: duration.slow,
                  ease,
                  delay: 0.25 + i * 0.12,
                }}
                aria-current={now ? "step" : undefined}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                {i < timeline.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-s-[11px] top-7 bottom-1 w-px",
                      mark === "done" ? "bg-success/50" : "bg-border"
                    )}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative grid size-6 shrink-0 place-items-center rounded-full border-2",
                    mark === "done" && "border-success bg-success",
                    mark === "current" && "border-brand bg-background",
                    mark === "attention" && "border-danger bg-background",
                    mark === "next" && "bg-background"
                  )}
                >
                  {mark === "attention" && (
                    <span className="size-2 rounded-full bg-danger" />
                  )}
                  {mark === "current" && (
                    <span className="size-2 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />
                  )}
                  {mark === "done" && (
                    <Check
                      className="size-3.5 text-background"
                      strokeWidth={3}
                    />
                  )}
                </span>
                <div
                  className={cn(
                    "flex min-w-0 flex-1 flex-col gap-1 pt-0.5",
                    now && "-mt-2 rounded-xl px-3 py-2.5",
                    mark === "current" && "bg-brand-muted/50",
                    mark === "attention" && "bg-danger/5"
                  )}
                >
                  <p
                    className={cn(
                      "text-sm font-medium",
                      mark === "next" && "text-muted-foreground"
                    )}
                  >
                    {stepTitle}
                  </p>
                  <p
                    className={cn(
                      "text-sm text-pretty",
                      mark === "current"
                        ? "text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {body}
                  </p>
                  {extra}
                </div>
              </m.li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
