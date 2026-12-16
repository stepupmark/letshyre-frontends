import { Alert } from "@workspace/ui/components/alert"
import { cn } from "@workspace/ui/lib/utils"
import type { ComponentProps } from "react"

/** The destructive alert in `danger`: shadcn's red at 90% sits right on 4.5:1 against white. */
export function ErrorAlert({
  className,
  ...props
}: Omit<ComponentProps<typeof Alert>, "variant">) {
  return (
    <Alert
      variant="destructive"
      className={cn(
        "text-danger *:data-[slot=alert-description]:text-danger",
        className
      )}
      {...props}
    />
  )
}
