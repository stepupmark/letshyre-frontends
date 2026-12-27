import { ChevronDownIcon } from "lucide-react"
import type { ReactNode } from "react"

export interface FaqItem {
  id: string
  question: string
  answer: ReactNode
}

export function GuideFaq({
  anchor,
  title,
  items,
}: {
  anchor: string
  title: string
  items: FaqItem[]
}) {
  return (
    <section
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      className="border-t pt-10 sm:pt-14"
    >
      <h2
        id={`${anchor}-title`}
        className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </h2>
      <ul className="mt-6 flex flex-col divide-y border-y">
        {items.map((item) => (
          <li key={item.id}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-4 rounded-md py-5 font-semibold outline-none group-open:text-brand-text hover:text-brand-text focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-lg [&::-webkit-details-marker]:hidden">
                <span className="flex-1 text-pretty">{item.question}</span>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted group-open:bg-brand-muted">
                  <ChevronDownIcon
                    aria-hidden
                    className="size-4 group-open:rotate-180 motion-safe:transition-transform"
                  />
                </span>
              </summary>
              <p className="max-w-prose pb-6 leading-relaxed text-pretty text-muted-foreground sm:pe-11">
                {item.answer}
              </p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
