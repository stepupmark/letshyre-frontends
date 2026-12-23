import { toast, type ExternalToast } from "sonner"

import { ErrorText } from "@/components/error-text"

type Options = Omit<ExternalToast, "description"> & { description?: string }

// errors wait to be read and closed instead of vanishing after a few seconds
export function errorToast(
  message: string,
  { description, ...options }: Options = {}
) {
  toast.error(<ErrorText>{message}</ErrorText>, {
    duration: Infinity,
    closeButton: true,
    description: description && <ErrorText>{description}</ErrorText>,
    ...options,
  })
}
