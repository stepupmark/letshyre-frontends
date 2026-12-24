import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useId } from "react"
import { Link } from "react-router"

import { Section, SectionHeader } from "./section"

/** An app link (`href`) or a page on this site (`to`). */
export type CtaAction = { label: string } & ({ href: string } | { to: string })

function ActionLink({
  action,
  outline = false,
}: {
  action: CtaAction
  outline?: boolean
}) {
  return (
    <Link
      to={"to" in action ? action.to : action.href}
      reloadDocument={"href" in action}
      className={cn(
        buttonVariants({
          variant: outline ? "outline" : "default",
          size: "lg",
        }),
        "h-auto min-h-10 max-w-full px-4 py-1.5 text-center whitespace-normal",
        outline && "border-foreground/20"
      )}
    >
      {action.label}
    </Link>
  )
}

export function CtaBand({
  eyebrow,
  title,
  description,
  primary,
  secondary,
}: {
  eyebrow?: string
  title: string
  description: string
  primary: CtaAction
  secondary: CtaAction
}) {
  const titleId = useId()

  return (
    <Section
      aria-labelledby={titleId}
      className="border-t bg-muted/40 py-12 sm:py-16"
    >
      <div className="flex flex-col items-start gap-6">
        <SectionHeader
          id={titleId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <div className="flex flex-wrap gap-3">
          <ActionLink action={primary} />
          <ActionLink action={secondary} outline />
        </div>
      </div>
    </Section>
  )
}
