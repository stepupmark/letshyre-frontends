import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { type ReactNode, useId } from "react"
import { Link } from "react-router"

import { Section, SectionHeader } from "./section"

export type CtaAction = { label: ReactNode } & (
  { href: string } | { to: string }
)

function ActionLink({
  action,
  outline = false,
  hero = false,
}: {
  action: CtaAction
  outline?: boolean
  hero?: boolean
}) {
  return (
    <Link
      to={"to" in action ? action.to : action.href}
      prefetch={hero && "to" in action ? "intent" : "none"}
      reloadDocument={"href" in action}
      className={cn(
        buttonVariants({
          variant: outline ? "outline" : "default",
          size: "lg",
        }),
        "site-action h-auto max-w-full px-4 py-2 text-center whitespace-normal max-sm:w-full",
        outline && "border-foreground/20 hover:border-brand"
      )}
    >
      {action.label}
    </Link>
  )
}

export function HeroActions({
  primary,
  secondary,
}: {
  primary: CtaAction
  secondary: CtaAction
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-3 max-sm:self-stretch">
      <ActionLink action={primary} hero />
      <ActionLink action={secondary} hero outline />
    </div>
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
        <div className="flex w-full flex-wrap gap-3">
          <ActionLink action={primary} />
          <ActionLink action={secondary} outline />
        </div>
      </div>
    </Section>
  )
}
