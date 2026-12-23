import { FieldError as BaseFieldError } from "@workspace/ui/components/field"
import type { ComponentProps } from "react"

import { ErrorText } from "./error-text"

type Props = Omit<
  ComponentProps<typeof BaseFieldError>,
  "children" | "errors"
> & { children?: string | null | false }

/** The field error for messages that can come from the server. */
export function FieldError({ children, ...props }: Props) {
  return (
    <BaseFieldError {...props}>
      {children && <ErrorText>{children}</ErrorText>}
    </BaseFieldError>
  )
}
