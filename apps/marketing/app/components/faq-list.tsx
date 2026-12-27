import { PlusIcon } from "lucide-react"

import { twoDigit } from "@/lib/two-digit"

import { UnbrokenTerms } from "./section"

export interface FaqItem {
  q: string
  a: string
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <ol className="flex min-w-0 flex-col gap-2 wrap-anywhere">
      {items.map((item, index) => (
        <li key={item.q}>
          <details
            className="group rounded-2xl border border-transparent transition-colors open:border-border open:bg-card hover:bg-muted/40 open:hover:bg-card"
            onToggle={({ currentTarget }) => {
              if (currentTarget.open)
                currentTarget.scrollIntoView({ block: "nearest" })
            }}
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-3 py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-5 sm:p-5 [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden
                className="w-5 shrink-0 text-sm font-semibold text-muted-foreground tabular-nums group-open:text-brand-text sm:w-6"
              >
                {twoDigit(index + 1)}
              </span>
              <span className="min-w-0 flex-1 font-medium text-pretty [&_span]:max-sm:whitespace-normal">
                <UnbrokenTerms text={item.q} />
              </span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors group-open:border-primary group-open:bg-primary group-open:text-primary-foreground">
                <PlusIcon
                  aria-hidden
                  className="size-4 transition-transform group-open:rotate-45 motion-reduce:transition-none"
                />
              </span>
            </summary>
            <p className="rise px-3 pb-5 text-pretty text-muted-foreground sm:ps-16 sm:pe-14 sm:pb-6">
              {item.a}
            </p>
          </details>
        </li>
      ))}
    </ol>
  )
}
