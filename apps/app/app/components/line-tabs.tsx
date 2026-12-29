import { Tabs as BaseTabs } from "@base-ui/react/tabs"
import { TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { cn } from "@workspace/ui/lib/utils"
import type { ComponentProps } from "react"

/** The app's one tab style: names on a line, with a bar that slides under the open one. */
export function LineTabsList({
  className,
  children,
  ...props
}: ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      {...props}
      variant="line"
      className={cn(
        "relative gap-0 border-b p-0 group-data-horizontal/tabs:h-11",
        className
      )}
    >
      {children}
      <BaseTabs.Indicator
        className="absolute bottom-0 h-0.5 rounded-full bg-brand transition-[translate,width] duration-300 ease-out motion-reduce:transition-none"
        style={{
          // Base UI measures the active tab from the physical left, in both directions
          left: 0,
          translate: "var(--active-tab-left) 0",
          width: "var(--active-tab-width)",
        }}
      />
    </TabsList>
  )
}

export function LineTab({
  count,
  className,
  children,
  ...props
}: ComponentProps<typeof TabsTrigger> & { count?: number }) {
  return (
    <TabsTrigger
      {...props}
      className={cn(
        "h-full flex-none gap-2 px-3 text-muted-foreground after:hidden data-active:text-brand-text",
        className
      )}
    >
      {children}
      {count !== undefined && (
        <span className="min-w-5 rounded-full bg-muted px-1.5 text-center text-xs text-muted-foreground tabular-nums">
          {count}
        </span>
      )}
    </TabsTrigger>
  )
}
