import { LightbulbIcon, TriangleAlertIcon } from "lucide-react"
import type { ReactNode } from "react"

export interface GuideStep {
  id: string
  title: string
  body: ReactNode
}

export function GuideChapter({
  anchor,
  eyebrow,
  title,
  lead,
  steps,
  scene,
  warning,
  noteLabel,
  note,
  children,
}: {
  anchor: string
  eyebrow: string
  title: string
  lead: string
  steps: GuideStep[]
  scene: ReactNode
  warning: boolean
  noteLabel: string
  note: ReactNode
  children?: ReactNode
}) {
  return (
    <section
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      className="border-t pt-10 first:border-t-0 first:pt-0 sm:pt-14"
    >
      <header className="max-w-prose text-lg">
        <p className="text-sm font-semibold text-brand-text">{eyebrow}</p>
        <h2
          id={`${anchor}-title`}
          className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          {title}
        </h2>
        <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">
          {lead}
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <ol className="@container flex flex-col">
          {steps.map((step, i) => (
            <li
              key={step.id}
              className="group flex gap-3 sm:gap-4 @max-[14rem]:flex-col"
            >
              <div
                aria-hidden
                className="flex flex-col items-center @max-[14rem]:items-start"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-muted text-xs font-semibold text-brand-text tabular-nums">
                  {i + 1}
                </span>
                {i < steps.length - 1 && (
                  <span className="mt-1.5 w-px flex-1 bg-border @max-[14rem]:hidden" />
                )}
              </div>
              <div className="flex max-w-prose flex-col gap-1.5 pb-7 group-last:pb-0">
                <h3 className="text-lg font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="leading-relaxed text-pretty text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="reveal w-full max-w-md self-start max-md:order-first max-md:justify-self-center md:sticky md:top-32 lg:top-24">
          {scene}
        </div>
      </div>

      <div className="mt-8">
        <GuideNote label={noteLabel} warning={warning}>
          {note}
        </GuideNote>
      </div>
      {children}
    </section>
  )
}

export function GuideNote({
  label,
  warning = false,
  children,
}: {
  label: string
  warning?: boolean
  children: ReactNode
}) {
  const Icon = warning ? TriangleAlertIcon : LightbulbIcon
  return (
    <div
      role="note"
      className={`max-w-2xl rounded-xl p-4 text-sm/relaxed ${warning ? "bg-warning-muted" : "bg-brand-muted"}`}
    >
      <strong className="mb-1.5 flex items-center gap-2 font-semibold">
        <Icon aria-hidden className="size-4 shrink-0" />
        {label}
      </strong>
      <p className="text-pretty">{children}</p>
    </div>
  )
}
