import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { ArrowRightIcon } from "lucide-react"
import { type ReactNode, useId } from "react"
import { Link } from "react-router"

import { Section, SectionHeader } from "./section"

export type CtaAction = { label: ReactNode } & (
  { href: string } | { to: string }
)

function ActionLink({
  action,
  outline = false,
  hero,
}: {
  action: CtaAction
  outline?: boolean
  hero?: "default" | "guide"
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
        "site-action h-auto max-w-full px-4 py-2 text-center wrap-anywhere whitespace-normal max-sm:w-full",
        outline && "border-foreground/20 hover:border-brand",
        outline &&
          hero === "guide" &&
          "border-foreground/45 hover:border-brand-text hover:bg-brand-muted hover:text-brand-text"
      )}
    >
      {action.label}
      {hero === "guide" && !outline && (
        <ArrowRightIcon aria-hidden className="size-4 rtl:rotate-180" />
      )}
    </Link>
  )
}

export function HeroActions({
  primary,
  secondary,
  variant = "default",
}: {
  primary: CtaAction
  secondary: CtaAction
  variant?: "default" | "guide"
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-3 max-sm:self-stretch",
        variant === "guide" ? "justify-center sm:mt-1" : "mt-2"
      )}
    >
      <ActionLink action={primary} hero={variant} />
      <ActionLink action={secondary} hero={variant} outline />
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
          className="w-full wrap-anywhere"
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
