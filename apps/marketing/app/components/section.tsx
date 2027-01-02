import { cn } from "@workspace/ui/lib/utils"
import type { ComponentProps, ReactNode } from "react"

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  )
}

/** Vertical rhythm for a page band. Give it an `aria-labelledby` pointing at its heading. */
export function Section({
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  return (
    <section className={cn("py-16 sm:py-24", className)} {...props}>
      <Container>{children}</Container>
    </section>
  )
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  className,
}: {
  id?: string
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-3", className)}>
      {eyebrow && (
        <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
      )}
      <h2
        id={id}
        className="text-3xl font-semibold tracking-tight text-balance wrap-break-word sm:text-4xl"
      >
        {title}
      </h2>
      {description && (
        <p className="text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  art,
  artOnMobile = false,
  variant = "default",
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  art?: ReactNode
  /** Keeps the art on phones, below the copy, for a picture that says something the copy doesn't. */
  artOnMobile?: boolean
  variant?: "default" | "masthead" | "guide"
}) {
  const masthead = variant === "masthead"
  const guide = variant === "guide"
  const centered = masthead || guide

  return (
    <header
      className={cn("overflow-hidden border-b", masthead && "bg-brand-muted")}
    >
      <Container
        className={cn(
          "py-10 sm:py-14",
          masthead && "pt-12 pb-10 sm:pt-16 sm:pb-12",
          guide && "py-8 sm:py-12",
          art &&
            "grid grid-cols-1 items-center gap-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]"
        )}
      >
        <div
          className={cn(
            "flex flex-col gap-4",
            centered && "items-center text-center",
            masthead && "gap-5",
            guide && "gap-3 wrap-anywhere sm:gap-4"
          )}
        >
          {eyebrow && (
            <p
              className={cn(
                "text-sm font-semibold text-primary",
                centered && "text-brand-text"
              )}
            >
              {eyebrow}
            </p>
          )}
          <h1
            className={cn(
              "text-4xl/display sm:text-5xl/display font-semibold tracking-tight text-balance wrap-break-word",
              art ? "max-w-xl" : "max-w-3xl",
              centered && "lg:max-w-none",
              guide &&
                "text-[clamp(2rem,9vw,2.25rem)]/display long-words:max-sm:text-3xl long-words:max-sm:[&>span]:text-brand-text lg:text-[3.5rem]/display max-sm:max-w-full max-sm:[&>span]:block"
            )}
          >
            {title}
          </h1>
          {description && (
            <p
              className={cn(
                "max-w-2xl text-lg/7 text-pretty text-muted-foreground",
                masthead && "max-w-3xl text-balance text-foreground/75",
                guide &&
                  "max-w-184 text-base/6 text-balance text-foreground/75 sm:text-lg/7"
              )}
            >
              {description}
            </p>
          )}
          {children}
        </div>
        {art && (
          <div
            className={cn(
              "mx-auto w-full max-w-md lg:max-w-none",
              !artOnMobile && "max-sm:hidden"
            )}
          >
            {art}
          </div>
        )}
      </Container>
    </header>
  )
}

const HYPHENATED_TERM = /([a-z]+(?:-[a-z]+){2,})/i

/** Keeps terms like "Result-as-a-Service" from breaking at a hyphen on phones. */
export function UnbrokenTerms({ text }: { text: string }) {
  return text.split(HYPHENATED_TERM).map((part, i) =>
    i % 2 ? (
      <span key={part} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  )
}
