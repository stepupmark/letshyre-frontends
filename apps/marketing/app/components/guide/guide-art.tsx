import { cn } from "@workspace/ui/lib/utils"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export function GuideArt({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden
      data-nosnippet
      className="overflow-hidden rounded-2xl border bg-card text-sm"
    >
      {children}
    </div>
  )
}

export function Portrait({
  of,
  className,
}: {
  of: "vyshnavi" | "arjun" | "meera"
  className?: string
}) {
  return (
    <img
      src={`/images/home/${of}.svg`}
      width="200"
      height="225"
      alt=""
      loading="lazy"
      className={className}
    />
  )
}

export function Paper({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "rounded-lg rounded-se-3xl border border-brand/30 bg-card p-4",
        className
      )}
    >
      {children}
    </div>
  )
}

export function Fact({
  icon: Icon,
  children,
  className,
}: {
  icon: LucideIcon
  children: ReactNode
  className?: string
}) {
  return (
    <li className="flex items-center gap-2">
      <Icon className={cn("size-4 shrink-0 text-success", className)} />
      {children}
    </li>
  )
}

export function Marked({ children }: { children: ReactNode }) {
  return (
    <mark className="bg-transparent bg-linear-to-b from-transparent from-55% to-brand/20 to-55% font-semibold text-inherit">
      {children}
    </mark>
  )
}

export function PenCircle({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block text-brand-text tabular-nums">
      {children}
      <svg
        viewBox="0 0 140 80"
        preserveAspectRatio="none"
        className="absolute -inset-x-2.5 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.25rem)] -rotate-6 overflow-visible"
      >
        <path
          pathLength={1}
          d="M113 10C73 -3 8 8 4 38C-2 72 69 81 110 68C151 55 144 14 87 8C61 5 29 12 16 24"
          strokeWidth={2}
          strokeLinecap="round"
          className="draw-in fill-none stroke-current"
        />
      </svg>
    </span>
  )
}

export function PenUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg
        viewBox="0 0 120 8"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-1.5 h-2 w-full text-brand"
      >
        <path
          pathLength={1}
          d="M2 5C30 1 70 2 118 3C80 4 50 5 34 7"
          strokeWidth={2}
          strokeLinecap="round"
          className="draw-in fill-none stroke-current"
        />
      </svg>
    </span>
  )
}

export function PenArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 44"
      className={cn("h-11 w-8 text-brand-text", className)}
    >
      <path
        pathLength={1}
        d="M8 3C25 7 27 22 16 39M7 31C10 34 13 37 15 40C18 36 22 33 27 32"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="draw-in fill-none stroke-current"
      />
    </svg>
  )
}
