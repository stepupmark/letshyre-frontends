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
  const className = cn(
    buttonVariants({ variant: outline ? "outline" : "default", size: "lg" }),
    "h-10 px-4",
    outline && "border-foreground/20"
  )

  return "to" in action ? (
    <Link to={action.to} className={className}>
      {action.label}
    </Link>
  ) : (
    <a href={action.href} className={className}>
      {action.label}
    </a>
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
