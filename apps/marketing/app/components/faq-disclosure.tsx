import { ChevronDownIcon } from "lucide-react"
import type { ReactNode } from "react"

export function FaqDisclosure({
  question,
  children,
  className,
}: {
  question: ReactNode
  children: ReactNode
  className: string
}) {
  return (
    <details name="faq" className={`group ${className}`}>
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-lg py-4 font-medium wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">{question}</span>
        <ChevronDownIcon
          aria-hidden
          className="mt-1 size-4 shrink-0 text-muted-foreground group-open:rotate-180"
        />
      </summary>
      <p className="max-w-prose pb-4 text-pretty wrap-anywhere text-muted-foreground [&_a]:underline [&_a]:underline-offset-3">
        {children}
      </p>
    </details>
  )
}
